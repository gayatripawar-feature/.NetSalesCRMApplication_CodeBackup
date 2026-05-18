using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.ValueObjects
{
    public sealed class Money
    {
        public decimal Amount { get; }
        public Money(decimal amount)
        {
            if (amount < 0)
            {
                //throw new DomainException("Amount cannot be negative.");
            }

            Amount = amount;
        }

        public override bool Equals(object? obj) =>
            obj is Money other && Amount == other.Amount;

        public override int GetHashCode() => Amount.GetHashCode();
    }
}
