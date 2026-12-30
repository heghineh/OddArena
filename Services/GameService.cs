
namespace OddArena.Services
{
    public class GameService
    {
        public string GetResult(int player, int computer, int n)
        {
            int difference = (player - computer + n) % n;

            if (difference == 0)
            {
                return "Draw!";
            }

            if (difference <= (n - 1) / 2)
            {
                return "You win!";
            }

            return "You lose!";
        }
    }
}
