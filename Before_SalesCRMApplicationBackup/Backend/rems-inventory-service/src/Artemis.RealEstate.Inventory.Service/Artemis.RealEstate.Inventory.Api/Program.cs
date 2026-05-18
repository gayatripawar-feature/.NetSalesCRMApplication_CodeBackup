using Artemis.RealEstate.Inventory.Domain.Exceptions;
using Artemis.RealEstate.Inventory.Domain.Repositories;
using Artemis.RealEstate.Inventory.Domain.Services;
using Artemis.RealEstate.Inventory.Domain.Settings;
using Artemis.RealEstate.Inventory.Infrastructure.Clients;
using Artemis.RealEstate.Inventory.Infrastructure.Persistence.Context;
using Artemis.RealEstate.Inventory.Infrastructure.Repositories;
using Artemis.RealEstate.Sales.Infrastructure.Repositories;
using Azure.Storage.Blobs;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System.Data;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.


builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

//Db connection
builder.Services.AddDbContext<InventoryDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("SqlConnection")));

builder.Services.AddAutoMapper(cfg => { }, assemblies: AppDomain.CurrentDomain.GetAssemblies());

builder.Services.AddScoped<IMapExceptionHandler, MapExceptionHandler>();
builder.Services.AddScoped<IInventoryService, InventoryService>();
builder.Services.AddScoped<IInventoryRepository, InventoryRepository>();
builder.Services.AddScoped<IAPFBankService, APFBankService>();
builder.Services.AddTransient<IAPFBankRepository, APFBankRepository>();
builder.Services.AddTransient<IAzureBlobStorageService, AzureBlobStorageService>();
builder.Services.AddTransient<IDocumentRepository, DocumentRepository>();
builder.Services.AddTransient<IDocumentService, DocumentService>();

builder.Services.Configure<AzureBlobStorageSettings>(
    builder.Configuration.GetSection("AzureBlobStorage"));

builder.Services.AddSingleton<BlobServiceClient>(sp =>
{
    var configuration = sp.GetRequiredService<IConfiguration>();
    var connectionString = configuration["AzureBlobStorage:ConnectionString"];

    return new BlobServiceClient(connectionString);
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
