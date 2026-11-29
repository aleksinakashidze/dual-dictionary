import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';

describe('AppController', () => {
  let app: TestingModule;

  beforeAll(async () => {
    app = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();
  });

  describe('ping', () => {
    it('returns the service status', () => {
      const appController = app.get<AppController>(AppController);
      expect(appController.ping()).toEqual({ status: 'ok', app: 'dual-dictionary-admin-api' });
    });
  });
});
