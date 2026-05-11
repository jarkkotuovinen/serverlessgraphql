import { ApolloServer } from '@apollo/server';
import {
  startServerAndCreateLambdaHandler,
  handlers,
} from '@as-integrations/aws-lambda';
import { typeDefs } from './schema/typeDefs';
import { resolvers } from './resolvers';

interface CognitoAuthorizer {
  claims: {
    sub: string;
    email: string;
    'cognito:username': string;
  };
}

interface LambdaContext {
  requestContext: {
    authorizer?: CognitoAuthorizer;
  };
}

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

export const graphqlHandler = startServerAndCreateLambdaHandler(
  server,
  handlers.createAPIGatewayProxyEventRequestHandler(),
  {
    context: async ({ event }) => {
      const lambdaEvent = event as any;

      // Extract user info from Cognito authorizer
      const authorizer = lambdaEvent.requestContext?.authorizer;

      if (!authorizer?.claims) {
        throw new Error('Unauthorized - No user information found');
      }

      return {
        userId: authorizer.claims.sub,
        email: authorizer.claims.email,
        username: authorizer.claims['cognito:username'],
      };
    },
  }
);
