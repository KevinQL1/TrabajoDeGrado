module.exports = class ConnectionEntity {
  constructor({
    id,
    user,
    countryId,
    channelId,
    operatorId,
    providerAccountId,
    webhook,
    createdAt
  }) {
    this.id = id
    this.user = user
    this.countryId = countryId
    this.channelId = channelId
    this.operatorId = operatorId
    this.providerAccountId = providerAccountId
    this.webhook = webhook
    this.createdAt = createdAt || new Date().toISOString()
    this.updatedAt = new Date().toISOString()
    this.validate()
  }

  validate() {
    if (this.id === '' || this.id === undefined) {
      throw new Error('id is required')
    }

    if (this.user === '' || this.user === undefined) {
      throw new Error('user is required')
    }

    if (this.channelId === '' || this.channelId === undefined) {
      throw new Error('channel is required')
    }

    if (this.operatorId === '' || this.operatorId === undefined) {
      throw new Error('operator is required')
    }

    if (this.providerAccountId === '' || this.providerAccountId === undefined) {
      throw new Error('provider account is required')
    }
  }
}
