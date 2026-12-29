# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Rate limiting' do
  around do |example|
    store = Rack::Attack.cache.store
    Rack::Attack.cache.store = ActiveSupport::Cache::MemoryStore.new
    example.run
  ensure
    Rack::Attack.cache.store = store
  end

  it 'throttles repeated sign-in attempts for one email across IPs' do
    user = create(:user)
    statuses = 11.times.map do |i|
      post user_session_path, params: { user: { email: user.email, password: 'wrong-password' } },
                              headers: { 'Accept' => 'application/json', 'REMOTE_ADDR' => "10.0.0.#{i}" }, as: :json
      response.status
    end
    expect(statuses.last).to eq(429)
    expect(json['errors']).to be_present
  end

  describe 'client IP' do
    def throttled_ip(forwarded_for)
      get '/api/v1/me', headers: { 'Accept' => 'application/json', 'X-Forwarded-For' => forwarded_for }
      expect(request.env.dig('rack.attack.throttle_data', 'api/ip', :discriminator)).to eq(request.remote_ip)
      request.remote_ip
    end

    it 'ignores addresses the client put in X-Forwarded-For itself' do
      expect(throttled_ip('198.51.100.1, 203.0.113.7')).to eq('203.0.113.7')
    end

    it 'looks past Cloudflare and private proxies' do
      expect(throttled_ip('198.51.100.1, 203.0.113.7, 162.158.10.20, 10.0.0.5')).to eq('203.0.113.7')
      expect(throttled_ip('2001:db8::7, 2606:4700::1')).to eq('2001:db8::7')
    end
  end
end
