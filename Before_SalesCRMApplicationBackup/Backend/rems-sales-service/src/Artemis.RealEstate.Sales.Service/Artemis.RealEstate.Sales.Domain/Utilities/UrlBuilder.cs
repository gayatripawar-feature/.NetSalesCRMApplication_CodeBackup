using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Utilities
{
    public static class UrlBuilder
    {
        public static string Build(string template, object values)
        {
            foreach (var prop in values.GetType().GetProperties())
            {
                var value = prop.GetValue(values)?.ToString() ?? "";
                template = template.Replace($"{{{prop.Name}}}", value);
            }
            return template;
        }
    }
}
