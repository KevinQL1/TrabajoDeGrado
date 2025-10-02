module.exports = class InfobipEntity {
  constructor({
    connectionId,
    userId,
    channelId,
    apikey,
    endpoint,
    sender,
    shortenUrl = true,
    transliteration = '',
    createdAt = new Date().toISOString()
  }) {
    this.connectionId = connectionId
    this.userId = userId
    this.channelId = channelId
    this.apikey = apikey
    this.endpoint = endpoint
    this.sender = sender
    this.shortenUrl = shortenUrl
    this.transliteration = transliteration
    this.createdAt = createdAt || createdAt.toISOString()
    this.updatedAt = new Date().toISOString()
    this.validate()
  }

  validate() {
    const TRANSLITERATION_LIST = [
      'TURKISH',
      'GREEK',
      'CYRILLIC',
      'SERBIAN_CYRILLIC',
      'BULGARIAN_CYRILLIC',
      'CENTRAL_EUROPEAN',
      'BALTIC',
      'NON_UNICODE'
    ]

    if (this.transliteration && !TRANSLITERATION_LIST.includes(this.transliteration)) {
      throw new Error("Transliteration doesn't exist in those allowed by onechannelhub")
    }
  }
}
