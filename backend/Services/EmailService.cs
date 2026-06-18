using Microsoft.Extensions.Logging;

namespace EstateHub.Services;

public class EmailService : IEmailService
{
    private readonly ILogger<EmailService> _logger;

    public EmailService(ILogger<EmailService> logger)
    {
        _logger = logger;
    }

    public Task SendLeadNotificationAsync(string agentEmail, string leadName, string listingTitle)
    {
        _logger.LogInformation(
            "[EMAIL STUB] To: {Email}, Subject: {Subject}, Body: {Summary}",
            agentEmail,
            "New Lead Notification",
            $"New lead '{leadName}' received for listing '{listingTitle}'");

        return Task.CompletedTask;
    }

    public Task SendViewingNotificationAsync(string recipientEmail, string leadName, string listingTitle, DateTime proposedTime)
    {
        _logger.LogInformation(
            "[EMAIL STUB] To: {Email}, Subject: {Subject}, Body: {Summary}",
            recipientEmail,
            "Viewing Scheduled",
            $"Viewing requested by '{leadName}' for listing '{listingTitle}' at {proposedTime:yyyy-MM-dd HH:mm}");

        return Task.CompletedTask;
    }

    public Task SendSavedSearchAlertAsync(string email, List<string> matchingListingTitles)
    {
        var listingSummary = string.Join(", ", matchingListingTitles);

        _logger.LogInformation(
            "[EMAIL STUB] To: {Email}, Subject: {Subject}, Body: {Summary}",
            email,
            "Saved Search Alert",
            $"New listings matching your saved search: {listingSummary}");

        return Task.CompletedTask;
    }
}
