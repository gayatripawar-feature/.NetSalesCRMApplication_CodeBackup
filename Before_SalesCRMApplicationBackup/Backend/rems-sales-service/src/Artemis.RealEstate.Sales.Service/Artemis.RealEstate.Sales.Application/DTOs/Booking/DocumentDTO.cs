using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Application.DTOs.Booking
{
    public class DocumentDTO
    {
        public long Id { get; set; }
        public long CustomerId { get; set; }
        public string DocumentUrl { get; set; } = string.Empty;
        public DateTime UploadedDate { get; set; }
        public DocumentTypeDTO? DocumentType { get; set; }
    }
}
