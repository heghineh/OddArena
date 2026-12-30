
using System.Security.Cryptography;
using System.Text;

namespace OddArena.Services
{
    public class HmacService
    {
        public string GenerateKey()
        {
            byte[] key =
                RandomNumberGenerator.GetBytes(32);

            return Convert.ToHexString(key);
        }

        public string CalculateHmac(
            string key,
            string message)
        {
            byte[] keyBytes =
                Convert.FromHexString(key);

            byte[] messageBytes =
                Encoding.UTF8.GetBytes(message);

            using HMACSHA256 hmac =
                new HMACSHA256(keyBytes);

            byte[] hash =
                hmac.ComputeHash(messageBytes);

            return Convert.ToHexString(hash);
        }
    }
}
