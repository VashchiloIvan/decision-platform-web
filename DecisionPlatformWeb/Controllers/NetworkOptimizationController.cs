using DecisionPlatformWeb.Entity.NetworkOptimization;
using DecisionPlatformWeb.Service.Solver;
using Microsoft.AspNetCore.Mvc;
using MultiCriteriaCsharpApi;
using System.Text.RegularExpressions;

namespace DecisionPlatformWeb.Controllers
{
    [Route("[controller]")]
    public class NetworkOptimizationController : Controller
    {
        private NetworkOptimizationSolver solver;

        [HttpGet]
        public IActionResult Index()
        {
            var model = new RequestModel();
            return View();
        }
        
        private MatrixList createMatrixList(List<double[][]> _matrices, int size)
        {
            try
            {
                if (_matrices == null)
                {
                    throw new ArgumentNullException();
                }

                Matrix matrix = new Matrix((uint)size, (uint)size, 0);
                MatrixList list = new MatrixList();

                foreach (var row in _matrices)
                {
                    for (int i = 0; i < size; i++)
                    {
                        for (int j = 0; j < size; j++)
                        {
                            matrix.set_value(i, j, row[i][j]);
                        }
                    }
                    list.Add(matrix);
                }

                return list;
            }
            catch (Exception ex) {
                throw;
            }
        }

        [HttpPost("SolveFromGraph")]
        public IActionResult Solving([FromBody]RequestModel model)
        {
            try
            {
                var matrixList = createMatrixList(model.matrix, model.MatrixSize);

                if (model.Method == "modifiedFloydWarshall")
                {
                    solver = new NetworkOptimizationSolver(matrixList.ElementAt(0), matrixList.ElementAt(1));
                }
                else
                {
                    solver = new NetworkOptimizationSolver(matrixList.ElementAt(0));
                }

                var result = solver.calculateNetworkOptimizationTask(model.Method);

                model.matrix.Clear();

                foreach (var row in result)
                {
                    var adding = new double[model.MatrixSize][];
                    for (int i = 0; i < model.MatrixSize; i++)
                    {
                        adding[i] = new double[model.MatrixSize];
                        for (int j = 0; j < model.MatrixSize; j++)
                        {
                            adding[i][j] = row.get_value(i, j);
                        }
                    }
                    model.matrix.Add(adding);
                }

                model.success = true;
                return Json(model);
            }
            catch (Exception ex)
            {
                model.matrix = new List<double[][]>();
                model.MatrixSize=0;
                model.Method = "";
                
                model.success = false;
                model.failure = $"Произошла ошибка: {ex.Message}";
                return Json(model);
            }
        }
    }
}