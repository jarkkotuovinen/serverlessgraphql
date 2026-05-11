import { DynamoDB } from 'aws-sdk';
import { APIGatewayProxyHandler } from 'aws-lambda';

const dynamoDb = new DynamoDB.DocumentClient();
const CONNECTIONS_TABLE = process.env.CONNECTIONS_TABLE!;

export const connectionHandler: APIGatewayProxyHandler = async (event) => {
  const connectionId = event.requestContext.connectionId!;
  const routeKey = event.requestContext.routeKey;

  if (routeKey === '$connect') {
    // Store connection
    const params = {
      TableName: CONNECTIONS_TABLE,
      Item: {
        connectionId,
        userId: event.requestContext.authorizer?.sub || 'anonymous',
        connectedAt: Date.now(),
        ttl: Math.floor(Date.now() / 1000) + 86400, // 24 hours TTL
      },
    };

    await dynamoDb.put(params).promise();

    return {
      statusCode: 200,
      body: 'Connected',
    };
  }

  if (routeKey === '$disconnect') {
    // Remove connection
    const params = {
      TableName: CONNECTIONS_TABLE,
      Key: { connectionId },
    };

    await dynamoDb.delete(params).promise();

    return {
      statusCode: 200,
      body: 'Disconnected',
    };
  }

  return {
    statusCode: 400,
    body: 'Invalid route',
  };
};

export const subscriptionHandler: APIGatewayProxyHandler = async (event) => {
  // Handle subscription messages
  // This would broadcast updates to connected clients
  // For a production app, you'd implement PubSub with DynamoDB Streams

  return {
    statusCode: 200,
    body: 'Subscription handled',
  };
};
