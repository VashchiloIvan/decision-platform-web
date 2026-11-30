namespace DecisionPlatformWeb.Service.Solver
{
    public class NetworkOptimizationSolver
    {
        private Matrix matrixInit { get; set; }
        private Matrix matrixInit2 { get; set; }
        private FordFulkerson FordFulkerson { get; set; }
        private MultiPoleMaxCircult multiPoleMaxCircult { get; set; }
        private MultiPoleShortestCircult MultiPoleShortestCircult { get; set; }
        private MultiPoleLimitCircult MultiPoleLimitCircult { get; set; }

        public NetworkOptimizationSolver(Matrix matrixInit)
        {
            this.matrixInit = matrixInit;
        }
        public NetworkOptimizationSolver(Matrix matrixInit, Matrix matrixInit2)
        {
            this.matrixInit = matrixInit;
            this.matrixInit2 = matrixInit2;
        }

        private MatrixList calculateFordFulkerson()
        {
            FordFulkerson = new FordFulkerson(matrixInit);
            var result = FordFulkerson.run();
            return result;
        }
        private MatrixList calculateFloydWarshall()
        {
            MultiPoleShortestCircult = new MultiPoleShortestCircult(matrixInit);
            var result = MultiPoleShortestCircult.run();
            return result;
        }
        private MatrixList calculateModiiedFloydWarshall()
        {
            MultiPoleLimitCircult = new MultiPoleLimitCircult(matrixInit,matrixInit2);
            var result = MultiPoleLimitCircult.run();
            return result;
        }
        private MatrixList calculateXYAlgorithm()
        {
            multiPoleMaxCircult = new MultiPoleMaxCircult(matrixInit);
            var result = multiPoleMaxCircult.run();

            return result;//...
        }

        public MatrixList calculateNetworkOptimizationTask(string methodType)
        {
            switch (methodType)
            {
                case "fordFulkerson":
                {
                    return calculateFordFulkerson();
                }
                case "floydWarshall":
                {
                    return calculateFloydWarshall();
                }
                case "modifiedFloydWarshall":
                {
                    return calculateModiiedFloydWarshall();
                }
                case "huAlgorithm":
                {
                    return calculateXYAlgorithm();
                }
                default: return new MatrixList();
            }
        }
    }
}
