namespace EstateHub.Services;

public interface IEmailService
{
    Task SendLeadNotificationAsync(string agentEmail, string leadName, string listingTitle);
    Task SendViewingNotificationAsync(string recipientEmail, string leadName, string listingTitle, DateTime proposedTime);
    Task SendSavedSearchAlertAsync(string email, List<string> matchingListingTitles);
}
