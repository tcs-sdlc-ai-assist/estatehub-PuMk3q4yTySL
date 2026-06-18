using EstateHub.DTOs;

namespace EstateHub.Services;

public interface IMediaService
{
    Task<PresignResult> GetPresignedUrlAsync(MediaPresignRequest request, string agentId);

    Task ReorderMediaAsync(string listingId, List<int> newOrder, string agentId, string brokerageId);

    Task SetCoverPhotoAsync(string listingId, int mediaIndex, string agentId, string brokerageId);
}
