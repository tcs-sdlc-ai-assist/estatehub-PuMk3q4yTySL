namespace EstateHub.Services;

public interface IAuditService
{
    Task LogPIIAccessAsync(string agentId, string leadId, string action);
    Task LogStageChangeAsync(string agentId, string leadId, string fromStage, string toStage);
}
