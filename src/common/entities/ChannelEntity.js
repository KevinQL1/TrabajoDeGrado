module.exports = class ChannelEntity {
  constructor({ id, name, operators }) {
    this.id = id
    this.name = name
    this.operators = operators
    this.validate()
  }

  validate() {
    if (this.id === undefined || this.id === '') {
      throw new Error('id is required')
    }
  }
}
