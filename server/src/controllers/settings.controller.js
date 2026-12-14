import { prisma } from '../config/prisma.js';
import { successResponse } from '../utils/response.js';

export class SettingsController {
  /**
   * Public: Retrieve public site settings dictionary
   */
  static async getSettings(req, res, next) {
    try {
      const settings = await prisma.siteSetting.findMany();
      const settingsMap = settings.reduce((acc, curr) => {
        acc[curr.key] = curr.value;
        return acc;
      }, {});
      return successResponse(res, settingsMap);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: Bulk update or insert site settings
   */
  static async updateSettings(req, res, next) {
    try {
      const updates = req.body; // Key-value object, e.g. { hero_headline: "...", whatsapp: "..." }

      const operations = Object.entries(updates).map(([key, value]) => {
        return prisma.siteSetting.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) }
        });
      });

      await prisma.$transaction(operations);

      const allSettings = await prisma.siteSetting.findMany();
      const settingsMap = allSettings.reduce((acc, curr) => {
        acc[curr.key] = curr.value;
        return acc;
      }, {});

      return successResponse(res, settingsMap, 'Settings updated successfully');
    } catch (error) {
      next(error);
    }
  }
}
