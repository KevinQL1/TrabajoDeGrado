const MessageEntity = require('./MessageEntity')

module.exports = class WhatsappMessageEntity extends MessageEntity {
  constructor({
    id,
    connectionId,
    userProfileName,
    origin,
    destination,
    direction,
    status,
    channelId,
    operatorId,
    type,
    content,
    messageIdOperator,
    sentWebhook,
    createdAt = new Date().toISOString(),
    seenAt = '',
    sentAt = '',
    deletedAt = ''
  }) {
    super({
      id,
      connectionId,
      userProfileName,
      origin,
      destination,
      direction,
      status,
      channelId,
      operatorId,
      type,
      content,
      createdAt,
      seenAt,
      sentAt,
      deletedAt
    })

    this.messageIdOperator = messageIdOperator
    this.sentWebhook = sentWebhook
  }

  validate() {
    super.validate()

    if (this.origin === '' || this.origin === undefined) {
      throw new Error('origin is required')
    }

    if (this.destination === '' || this.destination === undefined) {
      throw new Error('destination is required')
    }

    if (this.direction === '' || this.direction === undefined) {
      throw new Error('direction is required')
    }
  }
}
