import axios from 'axios';
import config from '../config';

export class AdjutorService {
  static async isBlacklisted(email: string): Promise<boolean> {
    try {
      const response = await axios.get(`${config.adjutor.baseUrl}/verification/karma/${email}`, {
        headers: {
          Authorization: `Bearer ${config.adjutor.apiKey}`,
        },
      });
      return response.status === 200;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return false;
      }
      console.error('Adjutor Karma API Error:', error.message);
      return false;
    }
  }
}
