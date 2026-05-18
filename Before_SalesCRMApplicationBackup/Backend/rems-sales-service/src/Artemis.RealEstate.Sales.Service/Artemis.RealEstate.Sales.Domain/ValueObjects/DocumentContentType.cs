using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.ValueObjects
{
    public static class DocumentContentType
    {
        public const string Doc = "application/msword";
        public const string Docx = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        public const string Pdf = "application/pdf";
        public const string Png = "image/png";
        public const string Jpeg = "image/jpeg";
        public const string Jpg = "image/jpg";
        public const string Txt = "text/plain";
        public const string Excel = "application/vnd.ms-excel";
        public const string ExcelX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        public const string PowerPoint = "application/vnd.ms-powerpoint";
        public const string PowerPointX = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    }
}
