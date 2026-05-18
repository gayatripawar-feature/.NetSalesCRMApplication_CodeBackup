using Artemis.RealEstate.Sales.Api.Common;
using Artemis.RealEstate.Sales.Application.Services;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Artemis.RealEstate.Sales.Infrastructure.Clients;
using Artemis.RealEstate.Sales.Domain.Settings;
using Artemis.RealEstate.Sales.Infrastructure.Repositories;
using Azure.Storage.Blobs;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Data.SqlClient;
using Microsoft.Identity.Web;
using System.Data;
using Polly;
using Polly.Extensions.Http;
using Artemis.RealEstate.Sales.Domain.Exceptions;


var builder = WebApplication.CreateBuilder(args);


//Configure authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddMicrosoftIdentityWebApi(options =>
                {
                    builder.Configuration.Bind("AzureAd", options);
                    options.TokenValidationParameters.NameClaimType = "name";
                }, options => { builder.Configuration.Bind("AzureAd", options); });

// Authorization: policy that requires the caller to be in one of the specified Azure AD groups
builder.Services.AddAuthorization(options =>
{
    // Replace these with the actual Azure AD group object IDs you want to allow
    var allowedGroupIds = new[] {
        builder.Configuration.GetSection("AzureAd:AllowedGroups").GetValue<string>("SalesGroupObjectId"),
        builder.Configuration.GetSection("AzureAd:AllowedGroups").GetValue<string>("ReceiptionistGroupObjectId"),
        builder.Configuration.GetSection("AzureAd:AllowedGroups").GetValue<string>("CRMGroupObjectId")
    };
    options.AddPolicy("RequireGroupMembership", policy =>
    {
        policy.RequireAuthenticatedUser();
        policy.RequireAssertion(context =>
        {
            // Normal case: groups are present as "groups" claim (space or multi-valued)
            var groupClaims = context.User.FindAll("groups").Select(c => c.Value).ToList();
            if (groupClaims.Count > 0)
            {
                return groupClaims.Intersect(allowedGroupIds, StringComparer.OrdinalIgnoreCase).Any();
            }
            // Fallback: token may use _claim_names + _claim_sources (group overage scenario)
            // In that case, groups are not directly present in the token and must be resolved
            // by calling Microsoft Graph using the user's oid. Detect this scenario and deny here.
            // A full solution would call Graph to retrieve group membership and then allow/deny.
            // For security, deny by default if groups are not present.
            return false;
        });
    });
});


// Add services to the container.
builder.Services.AddLazyCache();

builder.Services.AddControllers().AddNewtonsoftJson();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddTransient<IBookingRepository, BookingRepository>();
builder.Services.AddTransient<IInventoryService, InventoryService>();
builder.Services.AddTransient<IBookingService, BookingService>();
builder.Services.AddTransient<IEnquiryService, EnquiryService>();
builder.Services.AddTransient<IEnquiryRepository, EnquiryRepository>();
builder.Services.AddTransient<ILeadService, LeadService>();
builder.Services.AddTransient<ILeadRepository, LeadRepository>();
builder.Services.AddTransient<IAzureBlobStorageService, AzureBlobStorageService>();
builder.Services.AddTransient<IDocumentServiceRepository, DocumentServiceRepository>();
builder.Services.AddTransient<IDocumentService, DocumentService>();
builder.Services.AddTransient<ILookupService, LookupService>();
builder.Services.AddTransient<ILookupRepository, LookupRepository>();
builder.Services.AddTransient<IMapExceptionHandler, MapExceptionHandler>();
builder.Services.AddHttpClient<IBookingService, BookingService>();
builder.Services.AddHttpClient<IInventoryService, InventoryService>();

builder.Services.AddTransient<IHomeLoanApplicabilityService, HomeLoanApplicabilityService>();
builder.Services.AddTransient<IHomeLoanApplicabilityRepository, HomeLoanApplicabilityRepository>();
builder.Services.AddTransient<IChannelPartnerService, ChannelPartnerService>();
builder.Services.AddTransient<IChannelPartnerRepository, ChannelPartnerRepository>();
builder.Services.AddTransient<IAgreementRepository, AgreementRepository>();
builder.Services.AddTransient<IAgreementService, AgreementService>();


builder.Services.Configure<AzureBlobStorageSettings>(
    builder.Configuration.GetSection("AzureBlobStorage"));
builder.Services.Configure<List<DownStreamApiSettings>>(
    builder.Configuration.GetSection("Clients"));

builder.Services
.AddHttpClient<IInventoryService, InventoryService>()
.AddTransientHttpErrorPolicy(policy =>
    policy.WaitAndRetryAsync(3, _ => TimeSpan.FromSeconds(2)));

builder.Services.AddSingleton<BlobServiceClient>(sp =>
{
    var configuration = sp.GetRequiredService<IConfiguration>();
    var connectionString = configuration["AzureBlobStorage:ConnectionString"];

    return new BlobServiceClient(connectionString);
});

builder.Services.AddAutoMapper(cfg => { }, assemblies: AppDomain.CurrentDomain.GetAssemblies());

builder.Services.AddTransient<IDbConnection>(sp =>
{
    var connectionString = builder.Configuration.GetConnectionString("SqlConnection");
    return new SqlConnection(connectionString);
});

var app = builder.Build();

// register global exception handler
app.UseGlobalExceptionHandler();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
