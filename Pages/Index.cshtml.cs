
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using OddArena.Services;
using OddArena.Models;
using System.Security.Cryptography;
using System.Text.Json;

namespace OddArena.Pages
{
    public class IndexModel : PageModel
    {
        private readonly GameService game = new();
        private readonly HmacService hmacService = new();
        private readonly AiService aiService;

        public IndexModel(AiService aiService)
        {
            this.aiService = aiService;
        }

        public List<string> Moves { get; set; } =
            new List<string>
            {
                "Rock",
                "Paper",
                "Scissors"
            };

        public string? PlayerMove { get; set; }
        public string? ComputerMove { get; set; }
        public string? Result { get; set; }
        public string? ErrorMessage { get; set; }

        public string? RoundId { get; set; }
        public string? Hmac { get; set; }
        public string? RevealedKey { get; set; }

        private void LoadMoves()
        {
            string? savedMoves =
                HttpContext.Session.GetString("Moves");

            if (savedMoves != null)
            {
                Moves = JsonSerializer
                    .Deserialize<List<string>>(savedMoves)
                    ?? Moves;
            }
        }

        private void CreateRound()
        {
            string key = hmacService.GenerateKey();

            int computer =
                RandomNumberGenerator.GetInt32(Moves.Count);

            string hmac = hmacService.CalculateHmac(
                key,
                Moves[computer]
            );

            GameRound round = new GameRound
            {
                Id = Guid.NewGuid().ToString(),
                ComputerIndex = computer,
                SecretKey = key,
                Hmac = hmac,
                Moves = new List<string>(Moves)
            };

            HttpContext.Session.SetString(
                "CurrentRound",
                JsonSerializer.Serialize(round)
            );

            RoundId = round.Id;
            Hmac = round.Hmac;
        }

        public void OnGet()
        {
            LoadMoves();
            CreateRound();
        }

        public IActionResult OnPost(
            int? player,
            string? roundId)
        {
            LoadMoves();

            string? savedRound =
                HttpContext.Session.GetString("CurrentRound");

            if (savedRound == null)
            {
                return RedirectToPage();
            }

            GameRound? round =
                JsonSerializer.Deserialize<GameRound>(
                    savedRound
                );

            if (round == null ||
                round.Id != roundId)
            {
                return RedirectToPage();
            }

            if (player == null ||
                player < 0 ||
                player >= round.Moves.Count)
            {
                return BadRequest();
            }

            Moves = round.Moves;

            PlayerMove = Moves[player.Value];

            ComputerMove =
                Moves[round.ComputerIndex];

            Result = game.GetResult(
                player.Value,
                round.ComputerIndex,
                Moves.Count
            );

            Hmac = round.Hmac;
            RevealedKey = round.SecretKey;

            HttpContext.Session.Remove("CurrentRound");

            return Page();
        }

        public IActionResult OnPostSaveSettings(
            List<string> newMoves)
        {
            LoadMoves();

            if (newMoves.Count < 3 ||
                newMoves.Count % 2 == 0)
            {
                ErrorMessage =
                    "The number of moves must be odd and at least 3.";

                CreateRound();

                return Page();
            }

            if (newMoves.Any(string.IsNullOrWhiteSpace))
            {
                ErrorMessage =
                    "Move names cannot be empty.";

                CreateRound();

                return Page();
            }

            newMoves = newMoves
                .Select(move => move.Trim())
                .ToList();

            if (newMoves.Distinct(
                StringComparer.OrdinalIgnoreCase
                ).Count() != newMoves.Count)
            {
                ErrorMessage =
                    "Move names must be unique.";

                CreateRound();

                return Page();
            }

            HttpContext.Session.SetString(
                "Moves",
                JsonSerializer.Serialize(newMoves)
            );

            HttpContext.Session.Remove("CurrentRound");

            return RedirectToPage();
        }


        public async Task<IActionResult> OnPostAskAiAsync(
            [FromBody] AiRequest? request)
        {
            if (request == null ||
                string.IsNullOrWhiteSpace(request.Question))
            {
                return new JsonResult(new
                {
                    answer = "Please enter a question."
                })
                {
                    StatusCode = 400
                };
            }

            string question = request.Question.Trim();

            if (question.Length > 500)
            {
                return new JsonResult(new
                {
                    answer = "The question is too long."
                })
                {
                    StatusCode = 400
                };
            }

            LoadMoves();

            string answer = await aiService.AskAsync(
                question,
                Moves
            );

            return new JsonResult(new
            {
                answer
            });
        }

    }
}
