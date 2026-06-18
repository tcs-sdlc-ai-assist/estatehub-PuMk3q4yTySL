using EstateHub.Infrastructure;
using EstateHub.Models;
using Microsoft.Extensions.Logging;
using MongoDB.Driver;

namespace EstateHub.Services;

public class AuditService : IAuditService
{
    private readonly MongoDbContext _context;
    private readonly ILogger<AuditService> _logger;

    public AuditService(MongoDbContext context, ILogger<AuditService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task LogPIIAccessAsync(string agentId, string leadId, string action)
    {
        var auditEntry = new AuditEntry
        {
            Action = action,
            UserId = agentId,
            Timestamp = DateTime.UtcNow
        };

        var filter = Builders<Lead>.Filter.Eq(l => l.Id, leadId);
        var update = Builders<Lead>.Update.Push(l => l.Audit, auditEntry);

        await _context.Leads.UpdateOneAsync(filter, update);

        _logger.LogInformation(
            "PII Access logged - Agent: {AgentId}, Lead: {LeadId}, Action: {Action}",
            agentId, leadId, action);
    }

    public async Task LogStageChangeAsync(string agentId, string leadId, string fromStage, string toStage)
    {
        var auditEntry = new AuditEntry
        {
            Action = $"StageChange: {fromStage} \u2192 {toStage}",
            UserId = agentId,
            Timestamp = DateTime.UtcNow
        };

        var filter = Builders<Lead>.Filter.Eq(l => l.Id, leadId);
        var update = Builders<Lead>.Update.Push(l => l.Audit, auditEntry);

        await _context.Leads.UpdateOneAsync(filter, update);

        _logger.LogInformation(
            "Stage change logged - Agent: {AgentId}, Lead: {LeadId}, From: {FromStage}, To: {ToStage}",
            agentId, leadId, fromStage, toStage);
    }
}
