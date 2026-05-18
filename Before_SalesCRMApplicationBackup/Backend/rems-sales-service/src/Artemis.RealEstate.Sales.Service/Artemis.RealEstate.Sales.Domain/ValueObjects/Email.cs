using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.ValueObjects
{
    public sealed class Email
    {
        public string Address { get; }
        public Email(string address)
        {
            if (string.IsNullOrWhiteSpace(address) || !address.Contains("@"))
            {
                //throw new DomainException("Invalid email address.");
            }

            Address = address;
        }

        public override bool Equals(object? obj) =>
            obj is Email other && Address == other.Address;

        public override int GetHashCode() => Address.GetHashCode();
    }
}
