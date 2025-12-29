import { google } from 'googleapis';
import { prisma } from '@/lib/prisma';

export class GoogleSheetsService {
  private oauth2Client;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
  }

  getAuthUrl(userId: string) {
    const scopes = [
      'https://www.googleapis.com/auth/spreadsheets.readonly',
      'https://www.googleapis.com/auth/drive.readonly',
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      state: userId,
      prompt: 'consent',
    });
  }

  async handleOAuthCallback(code: string, userId: string) {
    const { tokens } = await this.oauth2Client.getToken(code);

    await prisma.account.upsert({
      where: {
        provider_providerAccountId: {
          provider: 'google',
          providerAccountId: userId,
        },
      },
      create: {
        userId,
        type: 'oauth',
        provider: 'google',
        providerAccountId: userId,
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: tokens.expiry_date ? Math.floor(tokens.expiry_date / 1000) : null,
        token_type: tokens.token_type,
        scope: tokens.scope,
        id_token: tokens.id_token,
      },
      update: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: tokens.expiry_date ? Math.floor(tokens.expiry_date / 1000) : null,
        token_type: tokens.token_type,
        scope: tokens.scope,
        id_token: tokens.id_token,
      },
    });

    return tokens;
  }

  async getAccessToken(userId: string) {
    const account = await prisma.account.findFirst({
      where: {
        userId,
        provider: 'google',
      },
    });

    if (!account) {
      throw new Error('Google account not connected');
    }

    const now = Math.floor(Date.now() / 1000);
    
    if (account.expires_at && account.expires_at < now) {
      return await this.refreshAccessToken(userId, account.refresh_token!);
    }

    return account.access_token!;
  }

  async refreshAccessToken(userId: string, refreshToken: string) {
    this.oauth2Client.setCredentials({
      refresh_token: refreshToken,
    });

    const { credentials } = await this.oauth2Client.refreshAccessToken();

    await prisma.account.updateMany({
      where: {
        userId,
        provider: 'google',
      },
      data: {
        access_token: credentials.access_token,
        expires_at: credentials.expiry_date ? Math.floor(credentials.expiry_date / 1000) : null,
      },
    });

    return credentials.access_token!;
  }

  async listUserSheets(userId: string) {
    const accessToken = await this.getAccessToken(userId);
    this.oauth2Client.setCredentials({ access_token: accessToken });

    const drive = google.drive({ version: 'v3', auth: this.oauth2Client });

    const response = await drive.files.list({
      q: "mimeType='application/vnd.google-apps.spreadsheet'",
      fields: 'files(id, name, modifiedTime, webViewLink)',
      orderBy: 'modifiedTime desc',
      pageSize: 50,
    });

    return response.data.files || [];
  }

  async getSheetData(userId: string, spreadsheetId: string, range: string = 'A1:ZZ') {
    const accessToken = await this.getAccessToken(userId);
    this.oauth2Client.setCredentials({ access_token: accessToken });

    const sheets = google.sheets({ version: 'v4', auth: this.oauth2Client });

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    return this.parseSheetData(response.data.values || []);
  }

  async getPublicSheetData(spreadsheetId: string, range: string = 'A1:ZZ') {
    const sheets = google.sheets({
      version: 'v4',
      auth: process.env.GOOGLE_API_KEY,
    });

    try {
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range,
      });

      return this.parseSheetData(response.data.values || []);
    } catch (error: any) {
      if (error.code === 403) {
        throw new Error('Sheet is not publicly accessible');
      }
      throw error;
    }
  }

  private parseSheetData(values: any[][]) {
    if (values.length === 0) {
      return { headers: [], rows: [] };
    }

    const headers = values[0].map((header, index) => 
      header || `Column${index + 1}`
    );

    const rows = values.slice(1).map(row => {
      const obj: Record<string, any> = {};
      headers.forEach((header, index) => {
        obj[header] = this.inferType(row[index]);
      });
      return obj;
    });

    return { headers, rows };
  }

  private inferType(value: any) {
    if (value === undefined || value === null || value === '') {
      return null;
    }

    const numValue = Number(value);
    if (!isNaN(numValue) && value.toString() === numValue.toString()) {
      return numValue;
    }

    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;

    return value;
  }

  parseSheetUrl(url: string): string | null {
    const patterns = [
      /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/,
      /^([a-zA-Z0-9-_]+)$/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  }
}

export const googleSheetsService = new GoogleSheetsService();
