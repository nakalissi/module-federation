// Serviço para listar funções Lambda e seus custos
import AWS from 'aws-sdk';

// Configuração da região AWS
AWS.config.update({ region: 'us-east-1' }); // Altere para sua região

// Inicializar clientes AWS
const lambda = new AWS.Lambda();
const costExplorer = new AWS.CostExplorer();

/**
 * Lista todas as funções Lambda na conta AWS
 */
async function listLambdaFunctions() {
  try {
    const params = {};
    const lambdaFunctions = await lambda.listFunctions(params).promise();
    
    // Extrair informações relevantes
    const functions = lambdaFunctions.Functions.map(func => ({
      name: func.FunctionName,
      runtime: func.Runtime,
      memory: func.MemorySize,
      timeout: func.Timeout,
      lastModified: func.LastModified
    }));
    
    return {
      success: true,
      functions
    };
  } catch (error) {
    console.error('Erro ao listar funções Lambda:', error);
    return {
      success: false,
      error: 'Não foi possível listar as funções Lambda: ' + error.message
    };
  }
}

/**
 * Obtém informações de custo das funções Lambda
 */
async function getLambdaCosts() {
  try {
    // Definir período para os últimos 30 dias
    const today = new Date();
    const startDate = new Date();
    startDate.setDate(today.getDate() - 30);
    
    const params = {
      TimePeriod: {
        Start: startDate.toISOString().split('T')[0],
        End: today.toISOString().split('T')[0]
      },
      Granularity: 'MONTHLY',
      Metrics: ['UnblendedCost'],
      GroupBy: [
        {
          Type: 'DIMENSION',
          Key: 'SERVICE'
        }
      ],
      Filter: {
        Dimensions: {
          Key: 'SERVICE',
          Values: ['AWS Lambda']
        }
      }
    };
    
    const costData = await costExplorer.getCostAndUsage(params).promise();
    
    // Tentar obter custos detalhados por função (requer tags apropriadas)
    let detailedCosts = null;
    try {
      const detailedParams = {
        TimePeriod: {
          Start: startDate.toISOString().split('T')[0],
          End: today.toISOString().split('T')[0]
        },
        Granularity: 'MONTHLY',
        Metrics: ['UnblendedCost'],
        GroupBy: [
          {
            Type: 'TAG',
            Key: 'Name'
          }
        ]
      };
      
      detailedCosts = await costExplorer.getCostAndUsage(detailedParams).promise();
    } catch (err) {
      console.log('Aviso: Não foi possível obter custos detalhados por função.');
    }
    
    return {
      success: true,
      totalCost: costData.ResultsByTime,
      detailedCosts: detailedCosts ? detailedCosts.ResultsByTime : null,
      message: 'Para custos detalhados por função, certifique-se de que suas funções Lambda estejam marcadas com tags apropriadas.'
    };
  } catch (error) {
    console.error('Erro ao obter custos das funções Lambda:', error);
    return {
      success: false,
      error: 'Não foi possível obter informações de custo: ' + error.message
    };
  }
}

export default {
  listLambdaFunctions,
  getLambdaCosts
};