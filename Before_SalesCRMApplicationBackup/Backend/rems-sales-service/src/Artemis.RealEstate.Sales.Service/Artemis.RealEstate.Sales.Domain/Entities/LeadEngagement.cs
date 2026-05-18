using Artemis.RealEstate.Sales.Domain.ValueObjects;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Artemis.RealEstate.Sales.Domain.Entities
{
    public class LeadEngagement
    {
        private string _status;
        public DateTime _assignedDate;
        private string _type;

        public int Id { get; set; }
        public string AssignedTo { get; set; }
        public DateTime AssignedDate { get; set; }
        public string AssignedBy { get; set; }
        public long LeadId { get; set; }
        public string Type { get { return _type; } }
        public string Status { get { return _status; } }
        public DateTime? NextFollowUpDate { get; set; }
        public DateTime? VisitScheduledDate { get; set; }
        public string Remarks { get; set; }

        public string UpdatedBy { get; set; }

        public void AssignSales()
        {
            _status = LeadStatus.ASSIGNED.ToString();
            _assignedDate = DateTime.Now;
        }
        public void ScheduleFollowUp(DateTime followUpDate)
        {
            if (followUpDate < DateTime.Now) throw new ArgumentException("Follow-up date cannot be in the past", nameof(followUpDate));
            _status = LeadStatus.FOLLOW_UP.ToString();
            NextFollowUpDate = followUpDate;
        }
        public void ScheduleVisit(DateTime visitDate)
        {
            if (visitDate < DateTime.Now) throw new ArgumentException("Visit date cannot be in the past", nameof(visitDate));
            _status = LeadStatus.VISIT_SCHEDULED.ToString();
            VisitScheduledDate = visitDate;
        }

        public void SetLeadType(string type)
        {
            switch (type)
            {
                case nameof(LeadType.HOT):
                    _type = LeadType.HOT.ToString();
                    break;
                case nameof(LeadType.WARM):
                    _type = LeadType.WARM.ToString();
                    break;
                case nameof(LeadType.COLD):
                    _type = LeadType.COLD.ToString();
                    break;
                case nameof(LeadType.LOST):
                    _type = LeadType.LOST.ToString();
                    break;
                case nameof(LeadType.REACTIVATE):
                    _type = LeadType.REACTIVATE.ToString();
                    break;
                case nameof(LeadType.UNDEFINED):
                    _type = LeadType.UNDEFINED.ToString();
                    break;
                default:
                    throw new ArgumentOutOfRangeException(nameof(type), "Invalid lead type value");
            }
        }

        public void SetEngagementStatus(string status)
        {
            if (string.IsNullOrWhiteSpace(status)) throw new ArgumentNullException(nameof(status));

            switch (status)
            {
                case nameof(LeadStatus.ASSIGNED):
                    _status = LeadStatus.ASSIGNED.ToString();
                    break;
                case nameof(LeadStatus.FOLLOW_UP):
                    _status = LeadStatus.FOLLOW_UP.ToString();
                    break;
                case nameof(LeadStatus.VISIT_SCHEDULED):
                    _status = LeadStatus.VISIT_SCHEDULED.ToString();
                    break;
                case nameof(LeadStatus.NOT_INTERESTED):
                    _status = LeadStatus.NOT_INTERESTED.ToString();
                    break;
                case nameof(LeadStatus.INVALID_NUMBER):
                    _status = LeadStatus.INVALID_NUMBER.ToString();
                    break;
                case nameof(LeadStatus.VISITED):
                    _status = LeadStatus.VISITED.ToString();
                    break;
                case nameof(LeadStatus.BOOKED):
                    _status = LeadStatus.BOOKED_IN_ANOTHER_PROJECT.ToString();
                    break;
                case nameof(LeadStatus.NOT_REACHABLE):
                    _status = LeadStatus.NOT_REACHABLE.ToString();
                    break;
                default:
                    throw new ArgumentOutOfRangeException(nameof(status), "Invalid status value");
            }
        }
    }
}
