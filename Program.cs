using OddArena.Services;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddRazorPages();
builder.Services.AddDistributedMemoryCache();

builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromMinutes(40);
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
});

builder.Services.AddHttpClient<AiService>(client =>
{
    client.Timeout = TimeSpan.FromSeconds(30);
});


builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = 429;

    options.GlobalLimiter =
        PartitionedRateLimiter.CreateChained(

            PartitionedRateLimiter.Create<HttpContext, string>(
                context =>
                {
                    if (!IsAiRequest(context))
                    {
                        return RateLimitPartition
                            .GetNoLimiter("game");
                    }

                    string ip = context.Connection
                        .RemoteIpAddress?.ToString()
                        ?? "unknown";

                    return RateLimitPartition
                        .GetFixedWindowLimiter(
                            ip,
                            _ => new FixedWindowRateLimiterOptions
                            {
                                PermitLimit = 10,
                                Window = TimeSpan.FromMinutes(1),
                                QueueLimit = 0,
                                AutoReplenishment = true
                            });
                }),

            PartitionedRateLimiter.Create<HttpContext, string>(
                context =>
                {
                    if (!IsAiRequest(context))
                    {
                        return RateLimitPartition
                            .GetNoLimiter("game");
                    }

                    return RateLimitPartition
                        .GetFixedWindowLimiter(
                            "ai-global",
                            _ => new FixedWindowRateLimiterOptions
                            {
                                PermitLimit = 30,
                                Window = TimeSpan.FromMinutes(1),
                                QueueLimit = 0,
                                AutoReplenishment = true
                            });
                })
        );
});


var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();

app.UseRouting();
app.UseRateLimiter();
app.UseSession();

app.UseAuthorization();

app.MapStaticAssets();
app.MapRazorPages()
   .WithStaticAssets();

app.Run();

static bool IsAiRequest(HttpContext context)
{
    return HttpMethods.IsPost(context.Request.Method)
        && string.Equals(
            context.Request.Query["handler"].ToString(),
            "AskAi",
            StringComparison.OrdinalIgnoreCase);
}

