using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;


namespace Artemis.RealEstate.Inventory.Domain.DTO
{
    public class UploadDocumentDTO
    {
        public int BankId { get; set; }
        public int PropertyId { get; set; }
        public IFormFile File { get; set; }
        public bool? IsActive { get; set; }
        public DateTime LastUpdatedDate { get; set; }
    }
}