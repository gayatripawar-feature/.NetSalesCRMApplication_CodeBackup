namespace Artemis.RealEstate.Security.Service
{
    public interface ILocalGroupService
    {
        public List<string> GetLocalGroupsFromIdentityGroupIds(List<string> groupIds);
    }

    public class LocalGroupService : ILocalGroupService
    {
        public List<string> GetLocalGroupsFromIdentityGroupIds(List<string> groupIds)
        {

            var matchedLocalGroupNames = new List<string>();

            //TODO: Read Indentity Groups & Local Group Mapping from Database and REMOVE Hardcoded Group Ids
            Dictionary<string, string> localGroupsMapping = new Dictionary<string, string>()
            {
                {"e4846856-515b-4fdb-b4a4-9e27b766b70f","Sales" },
                {"ec2fa870-af50-4ee7-9597-5c381f153c34","Receiptionist" },
                {"5ab58e60-a7b1-4061-af21-ab03f938e4e4","CRM"}
            };

            foreach (string groupId in groupIds) {

                if (localGroupsMapping.ContainsKey(groupId)) {
                    matchedLocalGroupNames.Add(localGroupsMapping[groupId]);
                }
            }

            return matchedLocalGroupNames;
        }
    }
}
