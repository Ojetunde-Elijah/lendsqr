import axios from 'axios';
import config from '../config';

export class AdjutorService {
  /**
   * Checks if a user is blacklisted in Lendsqr Adjutor Karma
   * @param email The email to check
   * @returns true if blacklisted, false otherwise
   */
  static async isBlacklisted(email: string): Promise<boolean> {
    try {
      const response = await axios.get(`${config.adjutor.baseUrl}/verification/karma/${email}`, {
        headers: {
          Authorization: `Bearer ${config.adjutor.apiKey}`,
        },
      });
      // According to Lendsqr Karma API, a successful response indicates the user is in the karma list
      return response.status === 200;
    } catch (error: any) {
      if (error.response?.status === 404) {
        // Not found in Karma means they are not blacklisted
        return false;
      }
      // If there's an API error, we might log it or throw an error depending on strictness
      // For MVP, we will allow them through if the API fails but we should log it
      console.error('Adjutor Karma API Error:', error.message);
      return false; // Safest fallback to avoid blocking valid users on API downtime
    }
  }
}
