//using API.Middlewares;
//using DAL.Context;
//using EL.Helpers;
//using Microsoft.AspNetCore.Mvc;
//using Microsoft.EntityFrameworkCore;
//using System.Globalization;

//namespace API.Controllers
//{
//    [ApiController]
//    [Route("api/[controller]")]
//    [MiddlewareFilter(typeof(UserMiddlewareConfiguration))]
//    public class SystemController : ControllerBase
//    {
//        private readonly MainContext _context;
//        private readonly IWebHostEnvironment _env;
//        private readonly IAppTimeProvider _time;

//        public SystemController(
//            MainContext context, 
//            IWebHostEnvironment env, 
//            IAppTimeProvider time)
//        {
//            _context = context;
//            _env = env;
//            _time = time;
//        }

//        [HttpPost("Backup")]
//        public async Task<IActionResult> Backup(CancellationToken ct = default)
//        {
//            var now = _time.LocalNow();
//            var stamp = now.ToString("dd_MM_yyyy_HH_mm_ss", CultureInfo.InvariantCulture);

//            var backupsDir = Path.Combine(_env.ContentRootPath, "Backups");
//            Directory.CreateDirectory(backupsDir);

//            var backupFileName = $"SchedPay-{stamp}.db";
//            var backupPath = Path.Combine(backupsDir, backupFileName);

//            try
//            {
//                await CreateSqliteBackupAsync(backupPath, ct);

//                return Ok(new
//                {
//                    message = "A successful backup was created.",
//                    file = backupFileName
//                });
//            }
//            catch (Exception ex)
//            {
//                return StatusCode(StatusCodes.Status500InternalServerError, new
//                {
//                    message = "Backup failed.",
//                    detail = ex.Message
//                });
//            }
//        }

//        private async Task CreateSqliteBackupAsync(string backupPath, CancellationToken ct)
//        {
//            var db = _context.Database;

//            if (System.IO.File.Exists(backupPath))
//                throw new InvalidOperationException("Backup file already exists.");

//            var safePath = backupPath.Replace("'", "''");

//            await db.OpenConnectionAsync(ct);
//            try
//            {
//                await db.ExecuteSqlRawAsync($"VACUUM INTO '{safePath}';", ct);
//            }
//            finally
//            {
//                await db.CloseConnectionAsync();
//            }
//        }
//    }
//}
