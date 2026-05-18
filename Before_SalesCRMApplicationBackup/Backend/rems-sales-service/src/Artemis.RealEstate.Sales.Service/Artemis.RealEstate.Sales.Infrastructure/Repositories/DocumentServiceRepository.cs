using Artemis.RealEstate.Sales.Domain.CacheKeys;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Enums;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Azure.Core;
using Azure.Storage.Blobs;
using Dapper;
using LazyCache;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory.Database;
using DocumentType = Artemis.RealEstate.Sales.Domain.Entities.DocumentType;

namespace Artemis.RealEstate.Sales.Infrastructure.Repositories
{
    public class DocumentServiceRepository : IDocumentServiceRepository
    {
        private readonly IDbConnection _dbConnection;
        private readonly IAppCache _appCache;
        private readonly ILogger<DocumentServiceRepository> _logger;
        public DocumentServiceRepository(IDbConnection dbConnection, IConfiguration configuration, IAppCache appCache, ILogger<DocumentServiceRepository> logger)
        {
            _dbConnection = dbConnection;
            _appCache = appCache;
            _logger = logger;
        }

        public async Task AddDocumentsAsync(long customerId, string documentType, string documentUrl)
        {
            try
            {
                List<DocumentType>? docTypeList = null;

                if (!_appCache.TryGetValue(CacheKeys.DocumentTypes, out List<DocumentType> documentTypes))
                {
                    const string getDocumentlistSql =
                        "select Id, DocumentName as DocumentTypeName from [Sales].[DocumentType]";

                    if (_dbConnection.State != ConnectionState.Open)
                        _dbConnection.Open();

                    var response = await _dbConnection.QueryAsync<DocumentType>(getDocumentlistSql);

                    docTypeList = response.ToList();
                    _appCache.Add(CacheKeys.DocumentTypes, docTypeList, TimeSpan.FromDays(1));
                }
                else
                {
                    docTypeList = documentTypes;
                }

                if (docTypeList == null) return;

                var docType = docTypeList.FirstOrDefault(x =>
                    !string.IsNullOrWhiteSpace(x.DocumentTypeName) &&
                    x.DocumentTypeName.Equals(documentType, StringComparison.OrdinalIgnoreCase));

                if (docType == null) return;

                var parameters = new
                {
                    CustomerId = customerId,
                    DocumentTypeId = docType.Id,
                    DocumentURL = documentUrl,
                    UploadedDate = DateTime.UtcNow
                };

                const string sql = @"
                                INSERT INTO [Sales].[Document]
                                (CustomerId, DocumentTypeId, DocumentURL, UploadedDate)
                                VALUES
                                (@CustomerId, @DocumentTypeId, @DocumentURL, @UploadedDate);";

                if (_dbConnection.State != ConnectionState.Open)
                    _dbConnection.Open();

                var rows = await _dbConnection.ExecuteAsync(sql, parameters);
            }
            catch (Exception)
            {
                _logger.LogError("Database error occur while uploading documents");
                throw;
            }

        }

        public async Task<string?> GetDocumentUrlAsync(long documentId)
        {
            const string sql = @"
                                SELECT DocumentURL
                                FROM [Sales].[Document]
                                WHERE Id = @Id";

            var parameter = new { Id = documentId };

            try
            {
                return await _dbConnection.QueryFirstOrDefaultAsync<string>(sql, parameter);

            }
            catch (Exception)
            {
                _logger.LogError("Database error occur while get document url");
                throw;
            }

        }
    }
}
