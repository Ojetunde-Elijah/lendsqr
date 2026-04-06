import axios from 'axios';
import { AdjutorService } from '../services/adjutor.service';

jest.mock('axios');

// Suppress console output that leaks into test runner output
const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
const mockAxios = axios as jest.Mocked<typeof axios>;

describe('AdjutorService', () => {
  afterEach(() => jest.clearAllMocks());
  afterAll(() => consoleErrorSpy.mockRestore());

  describe('isBlacklisted', () => {
    it('returns true when the Karma API responds with 200 (user is blacklisted)', async () => {
      mockAxios.get.mockResolvedValue({ status: 200, data: {} });

      const result = await AdjutorService.isBlacklisted('bad.actor@example.com');

      expect(result).toBe(true);
      expect(mockAxios.get).toHaveBeenCalledTimes(1);
    });

    it('returns false when the Karma API responds with 404 (user is clean)', async () => {
      const error = { response: { status: 404 } };
      mockAxios.get.mockRejectedValue(error);

      const result = await AdjutorService.isBlacklisted('clean.user@example.com');

      expect(result).toBe(false);
    });

    it('returns false (fail-open) when the Karma API is unavailable (network error)', async () => {
      mockAxios.get.mockRejectedValue(new Error('Network Error'));

      const result = await AdjutorService.isBlacklisted('any.user@example.com');

      // Fail-open: allow the user through on API downtime rather than blocking valid users
      expect(result).toBe(false);
    });

    it('calls the API with correct URL and Authorization header', async () => {
      mockAxios.get.mockResolvedValue({ status: 200, data: {} });

      await AdjutorService.isBlacklisted('test@example.com');

      expect(mockAxios.get).toHaveBeenCalledWith(
        expect.stringContaining('test@example.com'),
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: expect.stringContaining('Bearer') }),
        }),
      );
    });
  });
});
