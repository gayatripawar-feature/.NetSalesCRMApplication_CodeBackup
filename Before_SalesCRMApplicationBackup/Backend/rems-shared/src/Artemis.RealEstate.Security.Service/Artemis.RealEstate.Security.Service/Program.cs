using Artemis.RealEstate.Security.Service;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.Identity.Web;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddScoped<ILocalGroupService, LocalGroupService>();

// Bind configuration section to MySettings
builder.Services.Configure<AppSettings>(builder.Configuration);

// CORS: include both SPA and BFF origins (https and http as needed)
builder.Services.AddCors(options =>
{
    var allowedOrigins = builder.Configuration.GetValue<string>("CORSAllowedOrigins")?.Split(";") ?? Array.Empty<string>();
    options.AddPolicy(name: "AllowedSpecificOrigins",
    policy =>
    {
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Authentication: Cookie + OIDC
builder.Services.AddAuthentication(OpenIdConnectDefaults.AuthenticationScheme)
.AddMicrosoftIdentityWebApp(builder.Configuration.GetSection("AzureAd"))
.EnableTokenAcquisitionToCallDownstreamApi()
.AddInMemoryTokenCaches();


builder.Services.Configure<OpenIdConnectOptions>(OpenIdConnectDefaults.AuthenticationScheme, options =>
{
    // ensure the OIDC handler signs in using the cookie scheme
    options.SignInScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    options.SignedOutRedirectUri = builder.Configuration.GetValue<string>("PostLogoutRedirectUrl") ?? "/"; //your SPA home
});

// Cookie settings for cross-site cookie usage from SPA -> BFF
builder.Services.ConfigureApplicationCookie(options =>
{
    // When using cross-site cookies from SPA, SameSite=None and Secure required
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    options.Cookie.SameSite = SameSiteMode.None;
});

builder.Services.AddAuthorization();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Force HTTPS redirection so any HTTP requests are redirected to HTTPS
app.UseHttpsRedirection();
app.UseRouting();

// IMPORTANT: place UseCors early so preflight and redirect responses get CORS headers
app.UseCors("AllowedSpecificOrigins");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.Run();
