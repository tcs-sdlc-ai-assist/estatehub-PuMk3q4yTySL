namespace EstateHub.Exceptions;

public class RateLimitException : Exception
{
    public new string Message { get; }
    public int RetryAfterSeconds { get; }

    public RateLimitException(string message, int retryAfterSeconds) : base(message)
    {
        Message = message;
        RetryAfterSeconds = retryAfterSeconds;
    }
}
