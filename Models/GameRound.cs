
namespace OddArena.Models
{
    public class GameRound
    {
        public string Id { get; set; } = "";

        public int ComputerIndex { get; set; }

        public string SecretKey { get; set; } = "";

        public string Hmac { get; set; } = "";

        public List<string> Moves { get; set; } = new();
    }
}
