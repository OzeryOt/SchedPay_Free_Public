using System.Security.Cryptography;

namespace DTO.Services
{
    public static class SecurityServices
    {
        private const int DefaultSaltSize = 32;
        private const int DefaultIterations = 350_000;
        private const int HashSize = 64;

        public static string GenerateSalt(int size = DefaultSaltSize)
        {
            var saltBytes = RandomNumberGenerator.GetBytes(size);
            return Convert.ToBase64String(saltBytes);
        }

        public static string HashPassword(string password, string saltBase64, int iterations = DefaultIterations)
        {
            var saltBytes = Convert.FromBase64String(saltBase64);

            var hashBytes = Rfc2898DeriveBytes.Pbkdf2(
                password,
                saltBytes,
                iterations,
                HashAlgorithmName.SHA512,
                HashSize);

            return Convert.ToBase64String(hashBytes);
        }

        public static bool VerifyPassword(string password, string saltBase64, string expectedHashBase64, int iterations = DefaultIterations)
        {
            var saltBytes = Convert.FromBase64String(saltBase64);
            var expectedHashBytes = Convert.FromBase64String(expectedHashBase64);

            var actualHashBytes = Rfc2898DeriveBytes.Pbkdf2(
                password,
                saltBytes,
                iterations,
                HashAlgorithmName.SHA512,
                expectedHashBytes.Length);

            return CryptographicOperations.FixedTimeEquals(actualHashBytes, expectedHashBytes);
        }

        public static string GenerateRefreshToken(int sizeBytes = 64)
        {
            var bytes = RandomNumberGenerator.GetBytes(sizeBytes);
            return Convert.ToBase64String(bytes);
        }

        public static string GenerateRandomPassword(int length)
        {
            const string upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            const string lower = "abcdefghijklmnopqrstuvwxyz";
            const string digits = "0123456789";
            const string special = "/*-+";
            const string all = upper + lower + digits + special;

            if (length < 8) length = 8;

            var chars = new char[length];

            chars[0] = upper[RandomNumberGenerator.GetInt32(upper.Length)];
            chars[1] = lower[RandomNumberGenerator.GetInt32(lower.Length)];
            chars[2] = digits[RandomNumberGenerator.GetInt32(digits.Length)];
            chars[3] = special[RandomNumberGenerator.GetInt32(special.Length)];

            for (var i = 4; i < length; i++)
                chars[i] = all[RandomNumberGenerator.GetInt32(all.Length)];

            Shuffle(chars);
            return new string(chars);
        }

        private static void Shuffle(char[] array)
        {
            for (var i = array.Length - 1; i > 0; i--)
            {
                var j = RandomNumberGenerator.GetInt32(i + 1);
                (array[i], array[j]) = (array[j], array[i]);
            }
        }
    }
}
