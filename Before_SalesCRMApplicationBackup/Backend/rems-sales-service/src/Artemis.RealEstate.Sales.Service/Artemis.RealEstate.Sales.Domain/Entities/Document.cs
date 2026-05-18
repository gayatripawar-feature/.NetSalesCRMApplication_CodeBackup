using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class Document
    {

        public long Id { get; set; }

        public long CustomerId { get; set; }

        public long DocumentTypeId { get; set; }

        public string DocumentUrl { get; set; }

        public DateTime UploadedDate { get; set; }

        public DocumentType DocumentType { get; set; }


    }
}
