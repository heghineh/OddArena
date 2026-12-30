
# OddArena

A customizable Rock-Paper-Scissors web game
with cryptographic fairness verification
and an AI-powered assistant.

## Features

- Customizable odd number of moves
- Adding, removing and renaming moves
- Random move name generation
- Drag-and-drop reordering
- Non-transitive game rules
- Dynamic rules table
- HMAC-SHA256 commitment
- Client-side fairness verification
- Google Gemini AI assistant
- Multilingual AI responses
- API rate limiting
- Responsive dark-themed interface

## Technologies

- C#
- .NET 10
- ASP.NET Core Razor Pages
- Bootstrap
- HTML, CSS, JavaScript
- Web Crypto API
- Google Gemini API
- Docker

## Run locally

Requires .NET 10 SDK.

Configure the Gemini API key:

    dotnet user-secrets set "Gemini:ApiKey" "YOUR_API_KEY"

Run the application:

    dotnet restore
    dotnet run

## Author

Heghine Aghajanyan
