using Artemis.RealEstate.Sales.Application.DTOs;
using Artemis.RealEstate.Sales.Application.DTOs.Booking;
using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Exceptions;
using Artemis.RealEstate.Sales.Domain.Settings;
using Artemis.RealEstate.Sales.Domain.Utilities;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System.Net;
using System.Net.Http.Json;
using static System.Collections.Specialized.BitVector32;

namespace Artemis.RealEstate.Sales.Application.Services
{
    public class InventoryService : IInventoryService
    {
        private readonly HttpClient _httpClient;
        private readonly List<DownStreamApiSettings> _clients;
        private readonly ILogger<InventoryService> _logger;

        public InventoryService(HttpClient httpClient, IOptions<List<DownStreamApiSettings>> options, ILogger<InventoryService> logger)
        {
            _httpClient = httpClient;
            _clients = options.Value;
            _logger = logger;
        }

        public async Task<bool> CancelReservation(long propertyId,long bookingId, string lastUpdatedBy)
        {
            try
            {
                var inventoryConfig = _clients
                   .FirstOrDefault(x => x.Name.Equals(DownstreamServices.Inventory_Service, StringComparison.OrdinalIgnoreCase));

                if (!inventoryConfig.Endpoints.TryGetValue("CancelReservation", out var endpoint)) { }

                var url = inventoryConfig.BaseUrl+UrlBuilder.Build(endpoint,new {propertyId});

                var request = new
                {
                    BookingId = bookingId,
                    IsCancelled = true,
                    LastUpdatedBy = lastUpdatedBy       
                };

                var response = await _httpClient.PostAsJsonAsync(url, request);
                if (response.IsSuccessStatusCode)
                {
                    var result = await response.Content.ReadFromJsonAsync<DownStreamResponseDTO<bool>>();
                    return result.Data;
                }

                return false;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Downstream service error for {bookingId}", bookingId);
                throw new DownstreamServiceException(DownstreamServices.Inventory_Service, ex.Message, 500, ex);
            }
        }

        public async Task<UnitDTO> GetUnitDetails(int propertyId, int sectionId, int unitId)
        {
            try
            {
                var inventoryConfig = _clients
                    .FirstOrDefault(x => x.Name.Equals(DownstreamServices.Inventory_Service, StringComparison.OrdinalIgnoreCase));

                if (!inventoryConfig.Endpoints.TryGetValue("GetInventory", out var endpoint)) { }

                var url = inventoryConfig.BaseUrl + UrlBuilder.Build(endpoint, new { propertyId, sectionId, unitId });

                var response = await _httpClient.GetAsync(url);

                if (response.IsSuccessStatusCode)
                {
                    var readResponse = await response.Content.ReadFromJsonAsync<DownStreamResponseDTO<UnitDTO>>();
                    return readResponse.Data;
                }

                return null;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while fetching unit details");
                throw new DownstreamServiceException(DownstreamServices.Inventory_Service, ex.Message, 500, ex);
            }

        }

        public async Task<bool> ReserveInventory(int propertyId, long bookingId, int unitId, int? parkingId, string lastUpdatedBy)
        {
            try
            {
                var inventoryConfig = _clients
                    .FirstOrDefault(x => x.Name.Equals(DownstreamServices.Inventory_Service, StringComparison.OrdinalIgnoreCase));

                if (!inventoryConfig.Endpoints.TryGetValue("Reservation", out var endpoint)) { }
                    
                var url = inventoryConfig.BaseUrl + UrlBuilder.Build(endpoint, new { propertyId });

                var request = new
                {
                    BookingId = bookingId,
                    UnitId = unitId,
                    ParkingId = parkingId,
                    LastUpdatedBy = lastUpdatedBy
                };

                var response = await _httpClient.PostAsJsonAsync(url, request);
                if (response.IsSuccessStatusCode)
                {
                   var readResponse = await response.Content.ReadFromJsonAsync<DownStreamResponseDTO<bool>>();
                   return readResponse.Data;
                }
                return false;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex,"Downstream service error for {bookingId}",bookingId);
                throw new DownstreamServiceException(DownstreamServices.Inventory_Service, ex.Message, 500, ex);
            }

        }
    }
}
