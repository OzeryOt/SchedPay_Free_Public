namespace DTO.Models
{
    public class SuccessModel
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public object? Data { get; set; }

        public SuccessModel(bool success, string message, object? data = null)
        {
            Success = success;
            Message = message;
            Data = data;
        }

        public static SuccessModel IsSuccess(string message, object? data = null)
        {
            return new SuccessModel(true, message, data);
        }

        public static SuccessModel IsNotSuccess(string message, object? data = null)
        {
            return new SuccessModel(false, message, data);
        }
    }
}
