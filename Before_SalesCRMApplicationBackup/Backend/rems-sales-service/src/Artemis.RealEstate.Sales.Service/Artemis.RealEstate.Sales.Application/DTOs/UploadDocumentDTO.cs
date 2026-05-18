using Artemis.RealEstate.Sales.Domain.Enums;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;


namespace Artemis.RealEstate.Sales.Application.DTOs
{
    public class UploadDocumentDTO
    {
        public long CustomerId { get; set; }
        public string DocumentType { get; set; }
        public IFormFile File { get; set; }
        

    }
}