const {
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
  ScanCommand,
} = require('@aws-sdk/client-dynamodb')
const { marshall } = require('@aws-sdk/util-dynamodb')

module.exports = class DynamoDbAdapter {
  constructor() {
    this.ddb = new DynamoDBClient({ region: 'sa-east-1' })
  }

  async queryByPK(tableName, entity) {
    try {
      const command = new GetItemCommand({
        Key: marshall(entity),
        TableName: tableName
      })

      const response = await this.ddb.send(command)
      return response
    } catch (err) {
      throw new Error('Failed to query DynamoDB item')
    }
  }

  async queryByAttribute(tableName, entity, typeOperation = 'AND') {
    const typeOperationCapitalized =
      typeOperation.charAt(0).toUpperCase() + typeOperation.slice(1).toLowerCase()

    const filterExpression = Object.keys(entity)
      .map((key) => {
        const res = `#${key} = :${key}`
        return res
      })
      .join(` ${typeOperationCapitalized} `)

    const expressionAttributeValues = Object.keys(entity).reduce((acc, key) => {
      return {
        ...acc,
        [`:${key}`]: { S: entity[key] }
      }
    }, {})

    const expressionAttributeNames = Object.keys(entity).reduce((acc, key) => {
      return {
        ...acc,
        [`#${key}`]: key
      }
    }, {})

    const params = {
      TableName: tableName,
      FilterExpression: filterExpression,
      ExpressionAttributeValues: expressionAttributeValues,
      ExpressionAttributeNames: expressionAttributeNames
    }

    const command = new ScanCommand(params)
    const response = await this.ddb.send(command)
    return response.Items
  }

  async createOrUpdateItem(tableName, entity) {
    try {
      const marshalledEntity = marshall(entity, {
        convertClassInstanceToMap: true,
        removeUndefinedValues: true
      })
      const command = new PutItemCommand({
        Item: marshalledEntity,
        TableName: tableName,
        ReturnValues: 'ALL_OLD'
      })
      const response = await this.ddb.send(command)
      return response
    } catch (error) {
      throw new Error(error)
    }
  }
}
