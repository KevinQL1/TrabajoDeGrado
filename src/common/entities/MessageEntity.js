const crypto = require('crypto')
const KSUID = require('ksuid')

class MessageEntity {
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
    createdAt = new Date().toISOString(),
    seenAt = '',
    sentAt = '',
    deletedAt = ''
  }) {
    const ttl = new Date()
    ttl.setMonth(ttl.getMonth() + 3)

    this.id = id || KSUID.fromParts(new Date().getTime(), crypto.randomBytes(16)).string
    this.connectionId = connectionId
    this.userProfileName = userProfileName
    this.origin = origin
    this.destination = destination
    this.direction = direction
    this.status = status
    this.channelId = channelId
    this.operatorId = operatorId
    this.type = type
    this.content = content
    this.createdAt = createdAt || createdAt.toISOString()
    this.updatedAt = new Date().toISOString()
    this.seenAt = seenAt
    this.sentAt = sentAt
    this.deletedAt = deletedAt
    this.ttl = Math.floor(ttl.getTime() / 1000)
    this.validate()
  }

  validate() {
    if (this.connectionId === '' || this.connectionId === undefined) {
      throw new Error('connectionId is required')
    }
  }
}

module.exports = MessageEntity
