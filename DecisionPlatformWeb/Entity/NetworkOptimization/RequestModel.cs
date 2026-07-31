namespace DecisionPlatformWeb.Entity.NetworkOptimization
{
    public class RequestModel
    {
        public string Method { get; set; }
        public int MatrixSize { get; set; }
        public List<double[][]> matrix { get; set; }
        public string[] NodeLabels { get; set; }
        public bool success { get; set; }
        public string failure { get; set; }
    }
}
