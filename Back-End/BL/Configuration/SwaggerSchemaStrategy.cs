namespace BL.Configuration
{
    public static class SwaggerSchemaStrategy
    {
        public static string GetSchemaId(Type modelType)
        {
            return modelType.FullName.Replace(".", "_").Replace("+", "_");
        }
    }
}
