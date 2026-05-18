
using Artemis.RealEstate.Sales.Domain.ValueObjects;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class Lead
    {

        private string _source;

        public long Id { get; set; }
        public string Name { get; set; }
        public long Phone { get; set; }
        public string Email { get; set; }
        public string Address { get; set; }
        public string Interest { get; set; }
        public string Source { get {return _source; } }
        public string SourceDetails { get; set; }
        public string Status { get; set; }
        public string UpdatedBy { get; set; }
        public DateTime LastUpdatedDate { get; set; }
        public bool IsActive { get; set; }
        public ICollection<LeadEngagement> LeadEnagagements { get; set; }


        public void SetLeadSource(string source)
        {
            if (string.IsNullOrWhiteSpace(source))
                throw new ArgumentNullException(nameof(source));

            switch (source)
            {
                case nameof(LeadSource.ACTUAL_SITE):
                    _source = LeadSource.ACTUAL_SITE.ToString();
                    break;

                case nameof(LeadSource.HOARDING):
                    _source = LeadSource.HOARDING.ToString();
                    break;

                case nameof(LeadSource.FACEBOOK):
                    _source = LeadSource.FACEBOOK.ToString();
                    break;

                case nameof(LeadSource.INSTAGRAM):
                    _source = LeadSource.INSTAGRAM.ToString();
                    break;

                case nameof(LeadSource.WEBSITE):
                    _source = LeadSource.WEBSITE.ToString();
                    break;

                case nameof(LeadSource.PRINT_MEDIA):
                    _source = LeadSource.PRINT_MEDIA.ToString();
                    break;

                case nameof(LeadSource.RADIO):
                    _source = LeadSource.RADIO.ToString();
                    break;

                case nameof(LeadSource.GOOGLE_ADS):
                    _source = LeadSource.GOOGLE_ADS.ToString();
                    break;

                case nameof(LeadSource.EXHIBITION):
                    _source = LeadSource.EXHIBITION.ToString();
                    break;

                case nameof(LeadSource.ONLINE_PORTAL):
                    _source = LeadSource.ONLINE_PORTAL.ToString();
                    break;

                case nameof(LeadSource.DIRECT_CALL):
                    _source = LeadSource.DIRECT_CALL.ToString();
                    break;

                case nameof(LeadSource.PAMPHLET):
                    _source = LeadSource.PAMPHLET.ToString();
                    break;

                case nameof(LeadSource.CHANNEL_PARTNER):
                    _source = LeadSource.CHANNEL_PARTNER.ToString();
                    break;

                case nameof(LeadSource.REFERENCES):
                    _source = LeadSource.REFERENCES.ToString();
                    break;

                case nameof(LeadSource.WALK_IN):
                    _source = LeadSource.WALK_IN.ToString();
                    break;

                case nameof(LeadSource.OTHER):
                    _source = LeadSource.OTHER.ToString();
                    break;

                default:
                    throw new ArgumentOutOfRangeException(nameof(source), "Invalid lead source value");
            }
        }
    }
}