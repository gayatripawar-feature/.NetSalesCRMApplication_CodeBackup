using Artemis.RealEstate.Sales.Domain.Entities;
using Artemis.RealEstate.Sales.Domain.Exceptions;
using Artemis.RealEstate.Sales.Domain.Models;
using Artemis.RealEstate.Sales.Domain.Repositories;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Conventions;
using Microsoft.Extensions.Logging;
using System.ComponentModel;
using System.Data;
using System.Runtime.InteropServices;

namespace Artemis.RealEstate.Sales.Infrastructure.Repositories
{
    public class BookingRepository : IBookingRepository
    {
        private readonly IDbConnection _dbConnection;
        private readonly IMapExceptionHandler _mapExceptionHandler;
        private readonly ILogger<BookingRepository> _logger;
        public BookingRepository(IDbConnection dbConnection, IMapExceptionHandler mapExceptionHandler, ILogger<BookingRepository> logger)
        {
            _dbConnection = dbConnection;
            _mapExceptionHandler = mapExceptionHandler;
            _logger = logger;
        }

        public async Task<GetBookingResponse> GetAllBookingAsync(string? search, DateTime? fromDate, DateTime? toDate, int page = 1, int pageSize = 50, CancellationToken ct = default)
        {
            try
            {
                var parameters = new
                {
                    Search = search,
                    BookingFromDate = fromDate,
                    BookingToDate = toDate,
                    Page = page,
                    PageSize = pageSize,
                };

                if (_dbConnection.State != ConnectionState.Open)
                    _dbConnection.Open();


                using var multi = await _dbConnection.QueryMultipleAsync(
                   new CommandDefinition(
                       "[Sales].[sp_GetBookings]",
                       parameters,
                       commandType: CommandType.StoredProcedure,
                       cancellationToken: ct)
               ).ConfigureAwait(false);

                var bookingRows = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

                var bookingDetailRows = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

                var homeLoanRows = await multi.ReadAsync<dynamic>().ConfigureAwait(false);

                var count = await multi.ReadFirstOrDefaultAsync<int>().ConfigureAwait(false);

                var bookingLookup = new Dictionary<long, Booking>();
                var alloteeLookup = new Dictionary<long, Allotee>();
                var documentLookup = new Dictionary<long, Document>();
                var customerLookup = new Dictionary<long, Customer>();


                static T? Val<T>(object? o) => o is null || o is DBNull ? default : (T)o;

                foreach (var r in bookingRows)
                {
                    long bookingId = Val<long>(r.Id);

                    if (!bookingLookup.TryGetValue(bookingId, out var booking))
                    {
                        booking = new Booking
                        {
                            Id = bookingId,
                            BookingDate = Val<DateTime>(r.BookingDate),
                            BookingAmount = Val<decimal>(r.BookingAmount),
                            PaymentMode = Val<string>(r.PaymentMode) ?? string.Empty,
                            TransactionId = Val<string>(r.TransactionId) ?? string.Empty,
                            BankName = Val<string>(r.BankName) ?? string.Empty,
                            BranchName = Val<string>(r.BranchName) ?? string.Empty,
                            ChequeNo = Val<string>(r.ChequeNo) ?? string.Empty,
                            ChequeDate = Val<DateTime>(r.ChequeDate),
                            PropertyId = Val<int>(r.PropertyId),
                            SectionId = Val<int>(r.SectionId),
                            UnitId = Val<int>(r.UnitId),
                            FinalSquareFtRate = Val<decimal>(r.FinalSquareFtRate),
                            AgreementCost = Val<decimal>(r.AgreementCost),
                            StampDuty = Val<decimal>(r.StampDuty),
                            RegistrationFees = Val<decimal>(r.RegistrationFees),
                            GSTAmount = Val<decimal>(r.GSTAmount),
                            FundingType = Val<string>(r.FundingType) ?? string.Empty,
                            LastUpdatedBy = Val<string>(r.LastUpdatedBy) ?? string.Empty,
                            LastUpdatedDate = Val<DateTime>(r.LastUpdatedDate),
                            Allotees = new List<Allotee>()
                        };

                        bookingLookup.Add(bookingId, booking);
                    }
                }

                foreach (var r in bookingDetailRows)
                {
                    long bookingId = Val<long>(r.BookingId);
                    if (!bookingLookup.TryGetValue(bookingId, out var booking))
                        continue;

                    if (booking.Enquiry == null && Val<long>(r.EnquiryId) != 0)
                    {
                        booking.Enquiry = new Enquiry
                        {
                            Id = Val<long>(r.EnquiryId),
                            Source = Val<string>(r.Source) ?? string.Empty
                        };
                    }

                    long alloteeId = Val<long>(r.AlloteeId);
                    if (alloteeId == 0) continue;

                    if (!alloteeLookup.TryGetValue(alloteeId, out var allotee))
                    {
                        allotee = new Allotee
                        {
                            Id = alloteeId,
                            AlloteeType = new AlloteeType
                            {
                                Id = Val<int>(r.AlloteeTypeId),
                                TypeName = Val<string>(r.AlloteeTypeName) ?? string.Empty
                            }
                        };

                        alloteeLookup.Add(alloteeId, allotee);
                        booking.Allotees.Add(allotee);
                    }


                    long customerId = Val<long>(r.CustomerId);
                    if (customerId != 0)
                    {
                        if (!customerLookup.TryGetValue(customerId, out var customer))
                        {
                            customer = new Customer
                            {
                                Id = customerId,
                                FirstName = Val<string>(r.FirstName) ?? string.Empty,
                                MiddleName = Val<string>(r.MiddleName) ?? string.Empty,
                                LastName = Val<string>(r.LastName) ?? string.Empty,
                                DateOfBirth = Val<DateTime>(r.DateOfBirth),
                                PanNo = Val<string>(r.PanNo) ?? string.Empty,
                                AadharNo = Val<string>(r.AadharNo) ?? string.Empty,
                                Phone = Val<long>(r.Phone),
                                AlternateNo = Val<long>(r.AlternateNo),
                                Email = Val<string>(r.Email) ?? string.Empty,
                                Whatsapp = Val<long>(r.Whatsapp),
                                Address = Val<string>(r.Address) ?? string.Empty,
                                City = Val<string>(r.City) ?? string.Empty,
                                State = Val<string>(r.State) ?? string.Empty,
                                PinCode = Val<int>(r.PinCode),
                                Occupation = Val<string>(r.Occupation) ?? string.Empty,
                                IsActive = Val<bool>(r.IsActive),
                                LastUpdatedBy = Val<string>(r.LastUpdatedBy) ?? string.Empty,
                                LastUpdatedDate = Val<DateTime>(r.LastUpdatedDate),
                                Documents = new List<Document>()
                            };

                            customerLookup.Add(customerId, customer);
                        }

                        allotee.Customer = customer;
                    }


                    long documentId = Val<long>(r.DocumentId);
                    if (documentId != 0 && customerId != 0)
                    {
                        if (!documentLookup.TryGetValue(documentId, out var document))
                        {
                            document = new Document
                            {
                                Id = documentId,
                                CustomerId = customerId,
                                DocumentUrl = Val<string>(r.DocumentURL) ?? string.Empty,
                                UploadedDate = Val<DateTime>(r.UploadedDate),
                                DocumentType = new DocumentType
                                {
                                    Id = Val<long>(r.DocumentTypeId),
                                    DocumentTypeName = Val<string>(r.DocumentName) ?? string.Empty
                                }
                            };

                            documentLookup.Add(documentId, document);
                            customerLookup[customerId].Documents.Add(document);
                        }
                    }
                }

                foreach (var r in homeLoanRows)
                {
                    long bookingId = Val<long>(r.BookingId);

                    if (!bookingLookup.TryGetValue(bookingId, out var booking))
                        continue;

                    booking.HomeLoanDetails = new HomeLoanDetails
                    {
                        LoanAccountNo = Val<decimal?>(r.LoanAccountNo),
                        LoanAmount = Val<decimal?>(r.LoanAmount),
                        SanctionLetterUrl = Val<string>(r.SanctionLetterUrl),
                        BankName = Val<string>(r.BankName) ?? string.Empty,
                        BankerName = Val<string>(r.BankerName) ?? string.Empty,
                        BankerMobileNo = Val<string>(r.BankerMobileNo) ?? string.Empty
                    };
                }

                return new GetBookingResponse()
                {
                    PagedRecords = bookingLookup.Values.ToList(),
                    TotalRecords = count
                };
            }
            catch (Exception)
            {
                throw;
            }


        }

        public async Task<CreateBookingResponse> AddAsync(Booking booking, long? BookingId, CancellationToken ct = default)
        {
            try
            {

                if (_dbConnection.State != ConnectionState.Open)
                    _dbConnection.Open();

                var parameters = new DynamicParameters();

                parameters.Add("@BookingId", BookingId);
                parameters.Add("@EnquiryId", booking.EnquiryId);
                parameters.Add("@BookingDate", booking.BookingDate);
                parameters.Add("@BookingAmount", booking.BookingAmount);
                parameters.Add("@PaymentMode", booking.PaymentMode);
                parameters.Add("@TransactionId", booking.TransactionId);
                parameters.Add("@BankName", booking.BankName);
                parameters.Add("@BranchName", booking.BranchName);
                parameters.Add("@ChequeNo", booking.ChequeNo);
                parameters.Add("@ChequeDate", booking.ChequeDate);
                parameters.Add("@LastUpdatedBy", booking.LastUpdatedBy);
                parameters.Add("@PropertyId", booking.PropertyId);
                parameters.Add("@SectionId", booking.SectionId);
                parameters.Add("@UnitId", booking.UnitId);
                parameters.Add("@ParkingId", booking.ParkingId);
                parameters.Add("@FinalSquareFtRate", booking.FinalSquareFtRate);
                parameters.Add("@AgreementCost", booking.AgreementCost);
                parameters.Add("@StampDuty", booking.StampDuty);
                parameters.Add("@RegistrationFees", booking.RegistrationFees);
                parameters.Add("@GSTAmount", booking.GSTAmount);
                parameters.Add("@FundingType", booking.FundingType);

                var customerTvp = ToCustomerTVP(booking.Customers);

                parameters.Add(
                    "@Customers",
                    customerTvp.AsTableValuedParameter("[Sales].[CustomerTVP]")
                );

                using var multi = await _dbConnection.QueryMultipleAsync(
                    new CommandDefinition(
                        "[Sales].[sp_UpsertBookingWithAllottees]",
                        parameters,
                        commandType: CommandType.StoredProcedure,
                        cancellationToken: ct
                    )
                );

                var bookingData = await multi.ReadAsync<dynamic>();
                var bookedInventory = await multi.ReadAsync<dynamic>();

                static T? Val<T>(object? o) => o is null || o is DBNull ? default : (T)o;

                var lookup = new Dictionary<long, BookingResponse>();
                var bookInventory = new BookedInventoryResponse();

                foreach (var b in bookingData)
                {
                    var bookingId = Val<long>(b.BookingId);

                    if (!lookup.TryGetValue(bookingId, out var bookResponse))
                    {
                        bookResponse = new BookingResponse
                        {
                            BookingId = bookingId
                        };

                        lookup.Add(bookingId, bookResponse);
                    }

                    var customerId = Val<long>(b.CustomerId);

                    bookResponse.CustomerIds.Add(customerId);
                }

                foreach (var b in bookedInventory)
                {
                    bookInventory.BookingId = Val<long>(b.BookingId);
                    bookInventory.UnitId = Val<int>(b.UnitId);
                    bookInventory.ParkingId = Val<int?>(b.ParkingId);
                }

                var bookingResponse = lookup.Values.First();

                return new CreateBookingResponse
                {
                    BookingData = bookingResponse,
                    BookedInventoryData = bookInventory
                };
            }
            catch (SqlException ex)
            {
                _logger.LogError(ex, "Database error occured while creating booking with EnquiryId {EnquiryId}", booking.EnquiryId);
                throw _mapExceptionHandler.map(ex);

            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occured while creating booking with EnquiryId {EnquiryId}", booking.EnquiryId);
                throw;
            }

        }

        private static DataTable ToCustomerTVP(IEnumerable<Customer> customers)
        {
            var table = new DataTable();

            table.Columns.Add("FirstName", typeof(string));
            table.Columns.Add("MiddleName", typeof(string));
            table.Columns.Add("LastName", typeof(string));
            table.Columns.Add("DateOfBirth", typeof(DateTime));
            table.Columns.Add("PanNo", typeof(string));
            table.Columns.Add("AadharNo", typeof(string));
            table.Columns.Add("Phone", typeof(long));
            table.Columns.Add("AlternateNo", typeof(long));
            table.Columns.Add("Whatsapp", typeof(long));
            table.Columns.Add("Email", typeof(string));
            table.Columns.Add("Address", typeof(string));
            table.Columns.Add("City", typeof(string));
            table.Columns.Add("State", typeof(string));
            table.Columns.Add("PinCode", typeof(int));
            table.Columns.Add("Occupation", typeof(string));
            table.Columns.Add("IsActive", typeof(bool));
            table.Columns.Add("LastUpdatedBy", typeof(string));
            table.Columns.Add("AlloteeTypeName", typeof(string));

            foreach (var c in customers)
            {
                table.Rows.Add(
                    c.FirstName,
                    c.MiddleName,
                    c.LastName,
                    c.DateOfBirth,
                    c.PanNo,
                    c.AadharNo,
                    c.Phone,
                    c.AlternateNo,
                    c.Whatsapp,
                    c.Email,
                    c.Address,
                    c.City,
                    c.State,
                    c.PinCode,
                    c.Occupation,
                    c.IsActive,
                    c.LastUpdatedBy,
                    c.AlloteeTypeName
                );
            }

            return table;
        }

        public async Task<int> CancelBooking(Booking booking, CancellationToken ct = default)
        {
            try
            {
                var parameters = new
                {
                    Id = booking.Id,
                    CancellationReason = booking.CancellationReason,
                    CancellationDate = booking.CancellationDate,
                    IsCancelled = booking.IsCancelled,
                    LastUpdatedBy = booking.LastUpdatedBy,
                    LastUpdatedDate = booking.LastUpdatedDate
                };

                const string sql = @"
                                UPDATE [Sales].[Booking]
                                SET
                                    CancellationReason = @CancellationReason,
                                    CancellationDate   = @CancellationDate,
                                    IsCancelled        = @IsCancelled,
                                    LastUpdatedBy      = @LastUpdatedBy,
                                    LastUpdatedDate    = @LastUpdatedDate
                                WHERE Id = @Id;";
                if (_dbConnection.State != ConnectionState.Open)
                    _dbConnection.Open();
                var affectedRows = await _dbConnection.ExecuteAsync(sql, parameters);

                return affectedRows;
            }
            catch (SqlException ex)
            {
                _logger.LogError(ex, "Database error occured while cancellation of reservation for booking Id {bookingId}", booking.Id);
                throw _mapExceptionHandler.map(ex);

            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occured while cancellation of reservation for booking Id {bookingId}", booking.Id);
                throw;
            }

        }

    }
}
