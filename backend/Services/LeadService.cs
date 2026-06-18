using System.Text.RegularExpressions;
using EstateHub.DTOs;
using EstateHub.Exceptions;
using EstateHub.Infrastructure;
using EstateHub.Models;
using Microsoft.Extensions.Logging;
using MongoDB.Driver;

namespace EstateHub.Services;

public class LeadService : ILeadService
{
    private readonly MongoDbContext _context;
    private readonly IAuditService _auditService;
    private readonly IEmailService _emailService;
    private readonly ILogger<LeadService> _logger;

    private static readonly Regex EmailRegex = new(
        @"^[^@\s]+@[^@\s]+\.[^@\s]+$",
        RegexOptions.Compiled | RegexOptions.IgnoreCase);

    public LeadService(
        MongoDbContext context,
        IAuditService auditService,
        IEmailService emailService,
        ILogger<LeadService> logger)
    {
        _context = context;
        _auditService = auditService;
        _emailService = emailService;
        _logger = logger;
    }

    public async Task<LeadResponse> CreateLeadAsync(LeadCreateRequest request)
    {
        if (!string.IsNullOrEmpty(request.Honeypot))
        {
            _logger.LogWarning("Honeypot triggered for email {Email}", request.Email);
            return new LeadResponse
            {
                Id = MongoDB.Bson.ObjectId.GenerateNewId().ToString(),
                ListingId = request.ListingId,
                Name = request.Name,
                Email = request.Email,
                Phone = request.Phone,
                Message = request.Message,
                Stage = LeadStage.New,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
        }

        if (!EmailRegex.IsMatch(request.Email))
        {
            throw new ValidationException("Invalid email format");
        }

        var listing = await _context.Listings
            .Find(l => l.Id == request.ListingId && !l.IsDeleted)
            .FirstOrDefaultAsync();

        if (listing == null)
        {
            throw new NotFoundException("Listing", request.ListingId);
        }

        var now = DateTime.UtcNow;
        var lead = new Lead
        {
            ListingId = request.ListingId,
            AgentId = listing.AgentId,
            BrokerageId = listing.BrokerageId,
            Name = request.Name,
            Email = request.Email,
            Phone = request.Phone,
            Message = request.Message,
            Stage = LeadStage.New,
            CreatedAt = now,
            UpdatedAt = now
        };

        await _context.Leads.InsertOneAsync(lead);

        _logger.LogInformation("Lead {LeadId} created for listing {ListingId}", lead.Id, lead.ListingId);

        try
        {
            var agent = await _context.Agents
                .Find(a => a.Id == listing.AgentId)
                .FirstOrDefaultAsync();

            if (agent != null)
            {
                await _emailService.SendLeadNotificationAsync(agent.Email, lead.Name, listing.Title);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send lead notification email for lead {LeadId}", lead.Id);
        }

        return MapToResponse(lead);
    }

    public async Task<LeadResponse> UpdateStageAsync(string id, LeadStageUpdateRequest request, string agentId, string brokerageId)
    {
        var lead = await _context.Leads
            .Find(l => l.Id == id)
            .FirstOrDefaultAsync();

        if (lead == null)
        {
            throw new NotFoundException("Lead", id);
        }

        if (lead.BrokerageId != brokerageId)
        {
            throw new AuthorizationException("Access denied to this lead");
        }

        var previousStage = lead.Stage;

        var updateBuilder = Builders<Lead>.Update
            .Set(l => l.Stage, request.Stage)
            .Set(l => l.UpdatedAt, DateTime.UtcNow);

        if (request.Notes != null)
        {
            updateBuilder = updateBuilder.Set(l => l.Notes, request.Notes);
        }

        await _context.Leads.UpdateOneAsync(
            Builders<Lead>.Filter.Eq(l => l.Id, id),
            updateBuilder);

        await _auditService.LogStageChangeAsync(
            agentId,
            id,
            previousStage.ToString(),
            request.Stage.ToString());

        var updatedLead = await _context.Leads
            .Find(l => l.Id == id)
            .FirstOrDefaultAsync();

        _logger.LogInformation(
            "Lead {LeadId} stage updated from {FromStage} to {ToStage} by agent {AgentId}",
            id, previousStage, request.Stage, agentId);

        return MapToResponse(updatedLead);
    }

    public async Task<LeadResponse> GetLeadByIdAsync(string id, string agentId, string brokerageId)
    {
        var lead = await _context.Leads
            .Find(l => l.Id == id)
            .FirstOrDefaultAsync();

        if (lead == null)
        {
            throw new NotFoundException("Lead", id);
        }

        if (lead.BrokerageId != brokerageId)
        {
            throw new AuthorizationException("Access denied to this lead");
        }

        await _auditService.LogPIIAccessAsync(agentId, id, "ViewLead");

        return MapToResponse(lead);
    }

    public async Task<PaginatedResponse<LeadResponse>> GetLeadsByAgentAsync(
        string agentId,
        string brokerageId,
        LeadStage? stage,
        int page = 1,
        int pageSize = 20)
    {
        var filterBuilder = Builders<Lead>.Filter;
        var filters = new List<FilterDefinition<Lead>>
        {
            filterBuilder.Eq(l => l.AgentId, agentId),
            filterBuilder.Eq(l => l.BrokerageId, brokerageId)
        };

        if (stage.HasValue)
        {
            filters.Add(filterBuilder.Eq(l => l.Stage, stage.Value));
        }

        var combinedFilter = filterBuilder.And(filters);

        var totalCount = await _context.Leads.CountDocumentsAsync(combinedFilter);

        var leads = await _context.Leads
            .Find(combinedFilter)
            .SortByDescending(l => l.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();

        return new PaginatedResponse<LeadResponse>
        {
            Items = leads.Select(MapToResponse).ToList(),
            TotalCount = (int)totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    private static LeadResponse MapToResponse(Lead lead)
    {
        return new LeadResponse
        {
            Id = lead.Id,
            ListingId = lead.ListingId,
            AgentId = lead.AgentId,
            BrokerageId = lead.BrokerageId,
            Name = lead.Name,
            Email = lead.Email,
            Phone = lead.Phone,
            Message = lead.Message,
            Stage = lead.Stage,
            Notes = lead.Notes,
            CreatedAt = lead.CreatedAt,
            UpdatedAt = lead.UpdatedAt
        };
    }
}
