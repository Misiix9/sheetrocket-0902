import { google } from 'googleapis';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/errors';

export class GoogleSheetsService {
  private oauth2Client;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
  }

  private handleGoogleError(error: unknown, context: string): never {
    const err = error as { code?: number; message?: string };
    if (err.code === 403) {
      throw new AppError(
        'SHEET_NOT_ACCESSIBLE',
        'Sheet is not publicly accessible or you do not have permission',
        403,
        { context, originalError: err.message || 'Unknown error' }
      );
    }

    if (err.code === 404) {
      throw new AppError(
        'SHEET_FETCH_ERROR',
        'Sheet not found. Please check the sheet ID.',
        404,
        { context, originalError: err.message || 'Unknown error' }
      );
    }

    if (err.code === 400) {
      throw new AppError(
        'INVALID_REQUEST',
        'Invalid sheet ID or range format',
        400,
        { context, originalError: err.message || 'Unknown error' }
      );
    }

    throw new AppError(
      'GOOGLE_API_ERROR',
      `Google Sheets API error: ${err.message || 'Unknown error'}`,
      502,
      { context, originalError: err.message || 'Unknown error' }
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
    try {
      const { tokens } = await this.oauth2Client.getToken(code);

      if (!tokens.access_token) {
        throw new AppError(
          'GOOGLE_AUTH_ERROR',
          'Failed to obtain access token from Google',
          401
        );
      }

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
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(
        'GOOGLE_AUTH_ERROR',
        'Failed to authenticate with Google',
        401,
        { originalError: error instanceof Error ? error.message : String(error) }
      );
    }
  }

  async getAccessToken(userId: string) {
    try {
      const account = await prisma.account.findFirst({
        where: {
          userId,
          provider: 'google',
        },
      });

      if (!account || !account.access_token) {
        throw new AppError(
          'GOOGLE_AUTH_ERROR',
          'Google account not connected. Please reconnect your Google account.',
          401
        );
      }

      const now = Math.floor(Date.now() / 1000);

      if (account.expires_at && account.expires_at < now && account.refresh_token) {
        return await this.refreshAccessToken(userId, account.refresh_token);
      }

      return account.access_token;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(
        'DATABASE_ERROR',
        'Failed to retrieve authentication token',
        500,
        { originalError: error instanceof Error ? error.message : String(error) }
      );
    }
  }

  async refreshAccessToken(userId: string, refreshToken: string) {
    try {
      this.oauth2Client.setCredentials({
        refresh_token: refreshToken,
      });

      const { credentials } = await this.oauth2Client.refreshAccessToken();

      if (!credentials.access_token) {
        throw new AppError(
          'GOOGLE_AUTH_ERROR',
          'Failed to refresh access token',
          401
        );
      }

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

      return credentials.access_token;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(
        'GOOGLE_AUTH_ERROR',
        'Failed to refresh Google authentication',
        401,
        { originalError: error instanceof Error ? error.message : String(error) }
      );
    }
  }

  async listUserSheets(userId: string) {
    try {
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
    } catch (error) {
      if (error instanceof AppError) throw error;
      this.handleGoogleError(error, 'listUserSheets');
    }
  }

  async getSheetData(userId: string, spreadsheetId: string, range: string = 'A1:ZZ') {
    try {
      const accessToken = await this.getAccessToken(userId);
      this.oauth2Client.setCredentials({ access_token: accessToken });

      const sheets = google.sheets({ version: 'v4', auth: this.oauth2Client });

      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range,
      });

      return this.parseSheetData(response.data.values || []);
    } catch (error) {
      if (error instanceof AppError) throw error;
      this.handleGoogleError(error, `getSheetData(${spreadsheetId})`);
    }
  }

  async getPublicSheetData(spreadsheetId: string, range: string = 'A1:ZZ') {
    try {
      if (!process.env.GOOGLE_API_KEY) {
        throw new AppError(
          'GOOGLE_API_ERROR',
          'Google API key is not configured',
          500
        );
      }

      const sheets = google.sheets({
        version: 'v4',
        auth: process.env.GOOGLE_API_KEY,
      });

      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range,
      });

      return this.parseSheetData(response.data.values || []);
    } catch (error) {
      if (error instanceof AppError) throw error;
      this.handleGoogleError(error, `getPublicSheetData(${spreadsheetId})`);
    }
  }

  private parseSheetData(values: unknown[][]) {
    if (values.length === 0) {
      return { headers: [], rows: [] };
    }

    const headers = values[0].map((header, index) => {
      const headerStr = String(header || `Column${index + 1}`);
      return headerStr;
    });

    const rows = values.slice(1).map((row) => {
      const obj: Record<string, string | number | boolean | null> = {};
      headers.forEach((header, index) => {
        obj[header] = this.inferType(row[index]);
      });
      return obj;
    });

    return { headers, rows };
  }

  private inferType(
    value: unknown
  ): string | number | boolean | null {
    if (value === undefined || value === null || value === '') {
      return null;
    }

    const strValue = String(value);
    const numValue = Number(strValue);
    if (!isNaN(numValue) && strValue === numValue.toString()) {
      return numValue;
    }

    if (strValue.toLowerCase() === 'true') return true;
    if (strValue.toLowerCase() === 'false') return false;

    return strValue;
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
