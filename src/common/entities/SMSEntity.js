const MessageEntity = require('./MessageEntity')

module.exports = class SMSEntity extends MessageEntity {
  constructor({
    id,
    connectionId,
    origin,
    destination,
    direction,
    status,
    channelId = 'sms',
    operatorId,
    sender = '',
    type = 'text',
    content,
    messageIdOperator,
    createdAt = new Date().toISOString()
  }) {
    super({
      id,
      connectionId,
      origin,
      destination,
      direction,
      status,
      channelId,
      operatorId,
      type,
      content,
      createdAt
    })

    this.sender = sender
    this.messageIdOperator = messageIdOperator || 'N/A'
  }

  validate() {
    super.validate()
  }
}
