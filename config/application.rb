# frozen_string_literal: true

require_relative 'boot'

require 'rails'
# Pick the frameworks you want:
require 'active_model/railtie'
require 'active_job/railtie'
require 'active_record/railtie'
require 'active_storage/engine'
require 'action_controller/railtie'
require 'action_mailer/railtie'
# require "action_mailbox/engine"
# require "action_text/engine"
require 'action_view/railtie'
require 'action_cable/engine'
# require "rails/test_unit/railtie"

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

# Named RestaurantsApp (not Restaurants) so app namespaces never collide with the Restaurant domain.
module RestaurantsApp
  class Application < Rails::Application
    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 8.1

    # Product name shown in emails (working name until the brand is decided, PLAN §8).
    config.x.app_name = 'Restaurant Pro'

    # Please, add to the `ignore` list any other `lib` subdirectories that do
    # not contain `.rb` files, or that should not be reloaded or eager loaded.
    # Common ones are `templates`, `generators`, or `middleware`, for example.
    config.autoload_lib(ignore: %w[assets tasks])

    config.time_zone = 'Sarajevo'

    config.i18n.available_locales = %i[bs en]
    config.i18n.default_locale = :bs

    # JSON API only; the UI is the Next.js app in frontend/.
    config.api_only = true

    # Where the Next.js app runs (CORS origin, links in emails).
    config.x.frontend_url = ENV['FRONTEND_URL'].presence || begin
      raise 'FRONTEND_URL is not set' unless Rails.env.local?

      'http://localhost:3000'
    end

    # Public base URL of this API, used for file (avatar) links in JSON responses.
    config.x.api_url = ENV['API_URL'].presence || begin
      raise 'API_URL is not set' unless Rails.env.local?

      'http://localhost:3001'
    end

    config.middleware.use Rack::Attack

    # api_only leaves this middleware out, so config/initializers/content_security_policy.rb would have no effect.
    # Placed before ShowExceptions so error responses (404, 429, 500) carry the header too.
    config.middleware.insert_before ActionDispatch::ShowExceptions, ActionDispatch::ContentSecurityPolicy::Middleware

    config.generators do |g|
      g.orm :active_record, primary_key_type: :uuid
      g.test_framework :rspec, fixture: false, view_specs: false, helper_specs: false, routing_specs: false
      g.factory_bot dir: 'spec/factories'
      g.system_tests nil
    end
  end
end
